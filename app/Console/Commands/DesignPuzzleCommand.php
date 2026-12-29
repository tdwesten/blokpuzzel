<?php

namespace App\Console\Commands;

use App\Models\DailyPuzzle;
use App\Puzzles\ProviderFailure;
use App\Puzzles\PuzzleDesigner;
use Carbon\CarbonInterface;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Date;
use Throwable;

#[Signature('puzzles:design
    {date? : Only this day (YYYY-MM-DD); by default every day ahead that has no puzzle yet}
    {--replace : Design another puzzle for a future day that already has one}')]
#[Description('Let the AI agent design the puzzles of the coming days')]
class DesignPuzzleCommand extends Command
{
    public function handle(PuzzleDesigner $designer): int
    {
        try {
            $date = $this->argument('date') ? Date::parse($this->argument('date'))->startOfDay() : null;
        } catch (Throwable) {
            $this->components->error("{$this->argument('date')} is not a date.");

            return self::FAILURE;
        }

        $replace = (bool) $this->option('replace');

        if ($replace && ! $date?->greaterThan(Date::today())) {
            $this->components->error('Only a day after today can be replaced: give its date. Puzzles that have been played stay.');

            return self::FAILURE;
        }

        $dates = $date
            ? collect([$date])
            : collect(range(1, max(1, (int) config('blokpuzzel.days_ahead'))))->map(fn (int $days) => Date::today()->addDays($days));

        if (! $replace) {
            $dates = $dates->reject(fn (CarbonInterface $day) => DailyPuzzle::query()->whereDate('date', $day)->exists());
        }

        if ($dates->isEmpty()) {
            $this->components->info($date
                ? "There already is a puzzle for {$date->toDateString()}."
                : 'Every day ahead already has a puzzle.');

            return self::SUCCESS;
        }

        $provider = config('blokpuzzel.agent.provider');

        if (blank(config("ai.providers.{$provider}.key"))) {
            $this->components->warn($replace
                ? "No API key for {$provider}. The puzzle for {$date->toDateString()} stays as it is."
                : "No API key for {$provider}. The app makes the missing puzzles itself.");

            return $replace ? self::FAILURE : self::SUCCESS;
        }

        $failure = new ProviderFailure;
        $status = self::SUCCESS;

        foreach ($dates as $day) {
            try {
                $design = $designer->design($day);

                // Designing takes a while: the day may have begun in the meantime.
                if ($replace && ! $day->greaterThan(Date::today())) {
                    $this->components->error("{$day->toDateString()} has begun, so its puzzle stays.");

                    return self::FAILURE;
                }

                $puzzle = $replace
                    ? DailyPuzzle::replace($day, $design, DailyPuzzle::SOURCE_AGENT)
                    : DailyPuzzle::store($day, $design, DailyPuzzle::SOURCE_AGENT);

                $failure->reset();
                $this->components->info("The puzzle for {$day->toDateString()} is {$puzzle->full_name}.");
            } catch (Throwable $exception) {
                // The next scheduled run tries again. If none succeeds, the app makes the puzzle itself.
                report($exception);
                $this->components->error("No puzzle for {$day->toDateString()}: {$exception->getMessage()}");
                $status = self::FAILURE;

                if ($failure->makesGoingOnPointless($exception)) {
                    $this->components->error("Stopped: {$provider} cannot be used right now.");

                    break;
                }
            }
        }

        return $status;
    }
}
