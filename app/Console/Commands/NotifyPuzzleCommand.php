<?php

namespace App\Console\Commands;

use App\Http\Middleware\SetLocale;
use App\Models\DailyPuzzle;
use App\Models\PushSubscription;
use App\Models\Solve;
use App\Push\PushResult;
use App\Push\PushSender;
use App\Push\Vapid;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Date;
use RuntimeException;
use Throwable;

#[Signature('puzzles:notify')]
#[Description('Tell the devices that asked for it that the puzzle of today is ready')]
class NotifyPuzzleCommand extends Command
{
    public function handle(PushSender $sender): int
    {
        if (Vapid::publicKey() === null) {
            $this->components->warn('Notifications are not set up: the VAPID keys or subject are missing or wrong.');

            return self::SUCCESS;
        }

        $puzzle = DailyPuzzle::today();
        $today = Date::today()->toDateString();
        /** @var array<string, string> $payloads By language. */
        $payloads = [];

        $count = ['sent' => 0, 'gone' => 0, 'failed' => 0];
        $reason = null;

        $subscriptions = PushSubscription::query()
            ->where(fn ($query) => $query->whereNull('player_id')->orWhereNotIn(
                'player_id',
                Solve::query()->where('daily_puzzle_id', $puzzle->id)->select('player_id'),
            ))
            ->lazyById(100);

        foreach ($subscriptions as $subscription) {
            // Claimed before sending: rather a missed notification than two.
            if (! $subscription->claim($today)) {
                continue;
            }

            try {
                // Not worth delivering once the day is over.
                $payload = $payloads[$subscription->locale] ??= $this->payload($puzzle, $subscription->locale);
                $result = $sender->send($subscription, $payload, (int) Date::now()->diffInSeconds(Date::tomorrow()));
            } catch (Throwable $exception) {
                $result = PushResult::Failed;
                $reason = $exception::class;
            }

            if ($result === PushResult::Gone) {
                $subscription->delete();
            }

            $count[match ($result) {
                PushResult::Sent => 'sent',
                PushResult::Gone => 'gone',
                PushResult::Failed => 'failed',
            }]++;
        }

        $this->components->info("Sent {$count['sent']}, removed {$count['gone']}, failed {$count['failed']}.");

        if ($count['failed'] === 0) {
            return self::SUCCESS;
        }

        // Without the address: whoever has it can reach the device.
        report(new RuntimeException("{$count['failed']} puzzle notifications failed".($reason ? " ({$reason})" : '').'.'));

        return self::FAILURE;
    }

    /**
     * Nothing about the player: a notification can be read from a locked screen.
     */
    private function payload(DailyPuzzle $puzzle, string $locale): string
    {
        $locale = in_array($locale, SetLocale::LOCALES, true) ? $locale : 'nl';

        return json_encode([
            'title' => __('push.title', [], $locale),
            'body' => __('push.body', ['puzzle' => $puzzle->namesIn($locale)['fullName']], $locale),
            'url' => route('play', absolute: false),
            'tag' => $puzzle->gameId(),
            'lang' => $locale,
        ], JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE);
    }
}
