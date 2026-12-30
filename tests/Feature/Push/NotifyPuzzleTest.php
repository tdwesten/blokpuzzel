<?php

namespace Tests\Feature\Push;

use App\Models\DailyPuzzle;
use App\Models\Player;
use App\Models\PushSubscription;
use App\Push\PushResult;
use App\Push\PushSender;
use App\Push\WebPushSender;
use Closure;
use GuzzleHttp\Client;
use GuzzleHttp\Handler\MockHandler;
use GuzzleHttp\HandlerStack;
use GuzzleHttp\Psr7\Response;
use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\Exceptions;
use Minishlink\WebPush\VAPID;
use RuntimeException;
use Tests\TestCase;

class NotifyPuzzleTest extends TestCase
{
    use RefreshDatabase;

    /** @var list<array{endpoint: string, payload: array<string, string>, ttl: int}> */
    private array $sent = [];

    protected function setUp(): void
    {
        parent::setUp();

        $keys = VAPID::createVapidKeys();
        config(['blokpuzzel.push' => ['public_key' => $keys['publicKey'], 'private_key' => $keys['privateKey'], 'subject' => 'mailto:test@example.com']]);
        $this->travelTo(Date::parse('2026-12-29 08:00'));
        $this->sender(fn () => PushResult::Sent);
    }

    public function test_every_device_hears_about_the_puzzle_once_a_day(): void
    {
        $this->subscription('a');
        $this->subscription('b', Player::factory()->create());

        $this->artisan('puzzles:notify')->assertSuccessful();
        $this->artisan('puzzles:notify')->assertSuccessful();

        $this->assertCount(2, $this->sent);
        $this->assertSame([
            'title' => 'De puzzel van vandaag staat klaar',
            'body' => 'Bouw jij de kat?',
            'url' => '/spelen',
            'tag' => 'dag-2026-12-29',
            'lang' => 'nl',
        ], $this->sent[0]['payload']);
        $this->assertSame(16 * 3600, $this->sent[0]['ttl']);

        $this->travelTo(Date::parse('2026-12-30 08:00'));
        $this->artisan('puzzles:notify')->assertSuccessful();

        $this->assertCount(4, $this->sent);
    }

    public function test_each_device_hears_it_in_its_own_language(): void
    {
        foreach (['nl', 'en', 'fr', 'es', 'de'] as $locale) {
            $this->subscription($locale, locale: $locale);
        }

        $this->artisan('puzzles:notify')->assertSuccessful();

        $this->assertSame([
            'Bouw jij de kat?',
            'Can you build the cat?',
            "Aujourd’hui\u{00A0}: le chat. Tu viens jouer\u{00A0}?",
            'Hoy toca el gato. ¿Te apuntas?',
            'Heute: die Katze. Baust du mit?',
        ], array_column(array_column($this->sent, 'payload'), 'body'));
        $this->assertSame('Today’s puzzle is ready', $this->sent[1]['payload']['title']);
    }

    public function test_who_already_solved_today_is_left_alone(): void
    {
        $done = Player::factory()->create();
        $done->solve(DailyPuzzle::today());
        $this->subscription('done', $done);
        $this->subscription('guest');

        $this->artisan('puzzles:notify')->assertSuccessful();

        $this->assertSame([$this->endpoint('guest')], array_column($this->sent, 'endpoint'));
    }

    public function test_a_run_that_stops_halfway_does_not_send_twice(): void
    {
        $this->subscription('a');
        $this->subscription('b');
        // As after a crash right after the first device was claimed.
        PushSubscription::query()->firstOrFail()->claim('2026-12-29');

        $this->artisan('puzzles:notify')->assertSuccessful();

        $this->assertSame([$this->endpoint('b')], array_column($this->sent, 'endpoint'));
    }

    public function test_gone_devices_are_removed_and_one_failure_does_not_stop_the_rest(): void
    {
        Exceptions::fake();

        foreach (['broken', 'gone', 'busy', 'fine'] as $device) {
            $this->subscription($device);
        }

        $this->sender(fn (string $endpoint) => match (basename($endpoint)) {
            'broken' => throw new RuntimeException("cannot reach {$endpoint}"),
            'gone' => PushResult::Gone,
            'busy' => PushResult::Failed,
            default => PushResult::Sent,
        });

        $this->artisan('puzzles:notify')->assertFailed();

        $this->assertCount(4, $this->sent);
        $this->assertSame(
            array_map($this->endpoint(...), ['broken', 'busy', 'fine']),
            PushSubscription::query()->orderBy('id')->pluck('endpoint')->all(),
        );
        Exceptions::assertReported(fn (RuntimeException $exception) => str_contains($exception->getMessage(), '2 puzzle notifications failed')
            && ! str_contains($exception->getMessage(), 'https://'));
    }

    public function test_without_keys_nothing_is_sent(): void
    {
        config(['blokpuzzel.push.private_key' => null]);
        $this->subscription('a');

        $this->artisan('puzzles:notify')->assertSuccessful();

        $this->assertSame([], $this->sent);
    }

    public function test_it_runs_every_morning_in_dutch_time(): void
    {
        $event = collect($this->app->make(Schedule::class)->events())
            ->sole(fn ($event) => str_contains((string) $event->command, 'puzzles:notify'));

        $this->assertSame('0 8 * * *', $event->expression);
        $this->assertSame('Europe/Amsterdam', $event->timezone);
    }

    public function test_the_keys_command_prints_a_pair_and_saves_nothing(): void
    {
        $changed = fn () => tap(file_exists(base_path('.env')) ? filemtime(base_path('.env')) : null, fn () => clearstatcache());
        $before = $changed();

        Artisan::call('push:keys');

        $this->assertMatchesRegularExpression('/^VAPID_PUBLIC_KEY=[\w-]{87}\nVAPID_PRIVATE_KEY=[\w-]{43}\n$/', Artisan::output());
        $this->assertSame($before, $changed());
    }

    public function test_the_real_sender_encrypts_and_reads_the_answer_without_following_redirects(): void
    {
        // A faked network: nothing leaves this machine.
        $network = new MockHandler([new Response(201), new Response(410), new Response(404), new Response(503), new Response(302, ['Location' => 'https://example.com/'])]);
        $sender = new WebPushSender(new Client(['handler' => HandlerStack::create($network)]));
        $subscription = new PushSubscription([
            'endpoint' => $this->endpoint('a'),
            'public_key' => VAPID::createVapidKeys()['publicKey'],
            'auth_token' => rtrim(strtr(base64_encode(random_bytes(16)), '+/', '-_'), '='),
        ]);

        $this->assertSame(PushResult::Sent, $sender->send($subscription, '{"title":"x"}', 60));
        $request = $network->getLastRequest();
        $this->assertSame('aes128gcm', $request?->getHeaderLine('Content-Encoding'));
        $this->assertSame('60', $request->getHeaderLine('TTL'));
        $this->assertStringStartsWith('vapid t=', $request->getHeaderLine('Authorization'));
        $this->assertSame(PushResult::Gone, $sender->send($subscription, '{}', 60));
        $this->assertSame(PushResult::Gone, $sender->send($subscription, '{}', 60));
        $this->assertSame(PushResult::Failed, $sender->send($subscription, '{}', 60));
        $sender->send($subscription, '{}', 60);
        // A followed redirect would have asked the empty queue for another answer.
        $this->assertSame('fcm.googleapis.com', $network->getLastRequest()?->getUri()->getHost());

        $subscription->endpoint = 'https://example.com/';
        $this->assertSame(PushResult::Gone, $sender->send($subscription, '{}', 60));
    }

    private function subscription(string $device, ?Player $player = null, string $locale = 'nl'): void
    {
        PushSubscription::query()->create(['endpoint' => $this->endpoint($device), 'public_key' => 'key', 'auth_token' => 'auth', 'player_id' => $player?->id, 'locale' => $locale]);
    }

    private function endpoint(string $device): string
    {
        return "https://fcm.googleapis.com/fcm/send/{$device}";
    }

    /**
     * @param  Closure(string): PushResult  $answer
     */
    private function sender(Closure $answer): void
    {
        $record = function (array $message): void {
            $this->sent[] = $message;
        };

        $this->app->instance(PushSender::class, new class($answer, $record) implements PushSender
        {
            public function __construct(private readonly Closure $answer, private readonly Closure $record) {}

            public function send(PushSubscription $subscription, string $payload, int $ttl): PushResult
            {
                ($this->record)(['endpoint' => $subscription->endpoint, 'payload' => json_decode($payload, true), 'ttl' => $ttl]);

                return ($this->answer)($subscription->endpoint);
            }
        });
    }
}
