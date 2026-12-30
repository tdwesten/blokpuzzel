<?php

namespace App\Console\Commands;

use App\Puzzles\InvalidPuzzleException;
use App\Puzzles\ProviderFailure;
use App\Puzzles\PuzzleDesigner;
use App\Puzzles\PuzzlePreview;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Throwable;

#[Signature('puzzles:preview
    {--model= : The model to try; the configured one by default}
    {--count=14 : How many puzzles}')]
#[Description('Show what a model designs, on one HTML page, without saving any puzzle')]
class PreviewPuzzlesCommand extends Command
{
    public function handle(PuzzleDesigner $designer, PuzzlePreview $preview): int
    {
        $model = (string) ($this->option('model') ?: config('blokpuzzel.agent.model'));
        $count = filter_var($this->option('count'), FILTER_VALIDATE_INT, ['options' => ['min_range' => 1, 'max_range' => 100]]);
        $provider = config('blokpuzzel.agent.provider');

        if ($count === false) {
            $this->components->error('The count must be a number from 1 to 100.');

            return self::FAILURE;
        }

        if (blank(config("ai.providers.{$provider}.key"))) {
            $this->components->error("No API key for {$provider}, so there is nothing to preview.");

            return self::FAILURE;
        }

        $failure = new ProviderFailure;
        $results = [];
        $stopped = false;

        for ($number = 1; $number <= $count && ! $stopped; $number++) {
            $date = Date::today()->addDays($number);
            $attempts = 0;
            $design = null;
            $problem = null;

            try {
                // Every puzzle on its own: nothing to avoid, so no run sees what another made.
                $design = $designer->design($date, collect(), $model, function (int $attempt) use (&$attempts): void {
                    $attempts = $attempt;
                });
                $failure->reset();
                $this->components->info("{$number}/{$count}: {$design->fullName} ({$attempts} attempts)");
            } catch (Throwable $exception) {
                if (! $exception instanceof InvalidPuzzleException) {
                    report($exception);
                }

                $problem = $exception->getMessage();
                $stopped = $failure->makesGoingOnPointless($exception);
                $this->components->error("{$number}/{$count}: {$problem}");
            }

            $results[] = ['date' => $date, 'design' => $design, 'attempts' => $attempts, 'problem' => $problem];
        }

        $path = 'puzzle-previews/'.Str::slug($model).'-'.Date::now()->format('Y-m-d-His').'.html';
        Storage::disk('local')->put($path, $preview->html($model, $count, $results));
        $this->components->info('Written to '.Storage::disk('local')->path($path));

        if ($stopped) {
            $this->components->error("Stopped early: {$provider} cannot be used right now.");

            return self::FAILURE;
        }

        return array_filter(array_column($results, 'design')) === [] ? self::FAILURE : self::SUCCESS;
    }
}
