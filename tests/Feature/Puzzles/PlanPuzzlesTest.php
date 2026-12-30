<?php

namespace Tests\Feature\Puzzles;

use App\Ai\Agents\PuzzleAgent;
use App\Models\DailyPuzzle;
use App\Puzzles\FigureNames;
use App\Puzzles\PuzzleGenerator;
use Illuminate\Console\Scheduling\Event;
use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Schedule as ScheduleFacade;
use Illuminate\Support\Facades\Storage;
use Laravel\Ai\Exceptions\InsufficientCreditsException;
use Laravel\Ai\Exceptions\ProviderConnectionException;
use Laravel\Ai\Exceptions\RateLimitedException;
use Laravel\Ai\Prompts\AgentPrompt;
use PHPUnit\Framework\Attributes\DataProvider;
use RuntimeException;
use Tests\TestCase;
use Throwable;

class PlanPuzzlesTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        config(['ai.providers.anthropic.key' => 'test-key', 'blokpuzzel.days_ahead' => 3]);
        $this->travelTo(Date::parse('2026-12-29 18:05'));
        Http::preventStrayRequests();
    }

    public function test_fourteen_days_are_kept_ready_by_default(): void
    {
        $this->assertSame(14, (require config_path('blokpuzzel.php'))['days_ahead']);
    }

    public function test_every_missing_day_ahead_is_filled_oldest_first(): void
    {
        $this->planned('2026-12-31', 'Uil');
        PuzzleAgent::fake([$this->design('Slak'), $this->design('Kikker')]);

        $this->artisan('puzzles:design')->assertSuccessful();

        $this->assertSame(
            ['2026-12-30' => 'Slak', '2026-12-31' => 'Uil', '2027-01-01' => 'Kikker'],
            $this->names(),
        );
        PuzzleAgent::assertPromptedTimes(2);
    }

    public function test_no_figure_repeats_one_planned_ahead_or_made_earlier_in_the_run(): void
    {
        $this->planned('2026-12-31', 'Uil');
        PuzzleAgent::fake([$this->design('Uil'), $this->design('Slak'), $this->design('slak'), $this->design('Kikker')]);

        $this->artisan('puzzles:design')->assertSuccessful();

        $this->assertSame(['Slak', 'Uil', 'Kikker'], array_values($this->names()));
        PuzzleAgent::assertPrompted(fn (AgentPrompt $prompt) => str_contains($prompt->prompt, 'choose another one: Slak, Uil.'));
    }

    public function test_figures_planned_far_ahead_do_not_push_the_played_ones_out_of_sight(): void
    {
        $this->planned('2026-12-28', 'Gisteren');

        for ($day = 0; $day < 70; $day++) {
            $this->planned(Date::parse('2027-02-01')->addDays($day)->toDateString(), "Ver{$day}");
        }

        $this->assertContains('Gisteren', DailyPuzzle::figuresToAvoid());
        $this->assertContains('Ver0', DailyPuzzle::figuresToAvoid());
    }

    public function test_one_day_that_fails_does_not_block_the_others(): void
    {
        $broken = [...$this->design('Vis'), 'eyes' => []];
        PuzzleAgent::fake([$this->design('Slak'), $broken, $broken, $broken, $this->design('Kikker')]);

        $this->artisan('puzzles:design')->assertFailed();

        $this->assertSame(['2026-12-30' => 'Slak', '2027-01-01' => 'Kikker'], $this->names());
    }

    /**
     * @return array<string, array{Throwable, int}>
     */
    public static function providerProblems(): array
    {
        return [
            'no credit' => [InsufficientCreditsException::forProvider('anthropic'), 1],
            'rate limit' => [RateLimitedException::forProvider('anthropic'), 1],
            'unreachable' => [ProviderConnectionException::forProvider('anthropic'), 3],
            'something else' => [new RuntimeException('odd'), 5],
        ];
    }

    #[DataProvider('providerProblems')]
    public function test_it_stops_early_when_the_provider_cannot_be_used(Throwable $problem, int $prompts): void
    {
        config(['blokpuzzel.days_ahead' => 5]);
        PuzzleAgent::fake(fn () => throw $problem);

        $this->artisan('puzzles:design')->assertFailed();

        PuzzleAgent::assertPromptedTimes($prompts);
        $this->assertDatabaseCount('daily_puzzles', 0);
    }

    public function test_a_refused_key_stops_the_run_after_one_request(): void
    {
        Http::fake(['api.anthropic.com/*' => Http::response(['type' => 'error', 'error' => ['type' => 'authentication_error', 'message' => 'invalid x-api-key']], 401)]);

        $this->artisan('puzzles:design')->assertFailed();

        Http::assertSentCount(1);
    }

    public function test_the_request_to_anthropic_asks_for_the_configured_model_with_high_effort(): void
    {
        config(['blokpuzzel.days_ahead' => 1]);
        Http::fake(['api.anthropic.com/*' => Http::response([
            'type' => 'message',
            'model' => 'claude-opus-5-6',
            'stop_reason' => 'end_turn',
            'content' => [['type' => 'text', 'text' => json_encode($this->design('Slak'))]],
            'usage' => ['input_tokens' => 1, 'output_tokens' => 1],
        ])]);

        $this->artisan('puzzles:design')->assertSuccessful();

        Http::assertSent(fn ($request) => $request['model'] === 'claude-opus-5-6'
            && $request['max_tokens'] === 16000
            && $request['output_config']['effort'] === 'high'
            && $request['output_config']['format']['type'] === 'json_schema');
        $this->assertSame(['2026-12-30' => 'Slak'], $this->names());
    }

    public function test_colors_for_other_letters_than_the_map_has_are_refused(): void
    {
        $wrong = $this->design('Slak');
        $wrong['pieces'][3]['letter'] = 'E';
        PuzzleAgent::fake([$wrong, $this->design('Slak')]);

        $this->artisan('puzzles:design 2026-12-30')->assertSuccessful();

        PuzzleAgent::assertPrompted(fn (AgentPrompt $prompt) => str_contains($prompt->prompt, 'Every piece needs exactly one color.'));
    }

    public function test_a_future_puzzle_can_be_replaced(): void
    {
        $old = $this->planned('2026-12-30', 'Uil');
        PuzzleAgent::fake([$this->design('Uil'), $this->design('Kikker')]);

        $this->artisan('puzzles:design 2026-12-30 --replace')->assertSuccessful();

        $puzzle = DailyPuzzle::query()->sole();
        $this->assertSame($old->id, $puzzle->id);
        $this->assertSame('Kikker', $puzzle->name);
        $this->assertSame(DailyPuzzle::SOURCE_AGENT, $puzzle->source);
    }

    public function test_the_old_puzzle_stays_when_replacing_fails(): void
    {
        $this->planned('2026-12-30', 'Uil');
        PuzzleAgent::fake(fn () => [...$this->design('Kikker'), 'eyes' => []]);

        $this->artisan('puzzles:design 2026-12-30 --replace')->assertFailed();

        $this->assertSame(['2026-12-30' => 'Uil'], $this->names());

        config(['ai.providers.anthropic.key' => null]);
        $this->artisan('puzzles:design 2026-12-30 --replace')->assertFailed();

        $this->assertSame(['2026-12-30' => 'Uil'], $this->names());
    }

    public function test_today_and_the_past_cannot_be_replaced(): void
    {
        $this->planned('2026-12-28', 'Uil');
        $this->planned('2026-12-29', 'Vis');
        PuzzleAgent::fake()->preventStrayPrompts();

        $this->artisan('puzzles:design 2026-12-29 --replace')->assertFailed();
        $this->artisan('puzzles:design 2026-12-28 --replace')->assertFailed();
        $this->artisan('puzzles:design --replace')->assertFailed();

        PuzzleAgent::assertNeverPrompted();
        $this->assertSame(['2026-12-28' => 'Uil', '2026-12-29' => 'Vis'], $this->names());
    }

    public function test_a_preview_draws_every_puzzle_and_saves_none(): void
    {
        Storage::fake('local');
        $this->planned('2026-12-30', 'Slak');
        $broken = [...$this->design('Vis'), 'eyes' => []];
        PuzzleAgent::fake([$this->design('Slak'), $broken, $this->design('Slak'), $broken, $broken, $broken]);

        $this->artisan('puzzles:preview --model=claude-sonnet-5-6 --count=3')->assertSuccessful();

        $files = Storage::disk('local')->files('puzzle-previews');
        $this->assertSame(['puzzle-previews/claude-sonnet-5-6-2026-12-29-180500.html'], $files);
        $html = (string) Storage::disk('local')->get($files[0]);
        $this->assertStringContainsString('2 of 3 puzzles made.', $html);
        $this->assertStringContainsString('Slak (de slak)', $html);
        $this->assertStringContainsString('es: Caracol, el caracol', $html);
        $this->assertStringContainsString('attempts: 1', $html);
        $this->assertStringContainsString('attempts: 2', $html);
        $this->assertStringContainsString('attempts: 3', $html);
        $this->assertStringContainsString('The figure needs 1 or 2 eyes.', $html);
        $this->assertSame(2, substr_count($html, '<svg'));
        $this->assertSame(2, substr_count($html, 'class="eye"'));
        $this->assertSame(['2026-12-30' => 'Slak'], $this->names());
        PuzzleAgent::assertPrompted(fn (AgentPrompt $prompt) => $prompt->model === 'claude-sonnet-5-6');
        PuzzleAgent::assertNotPrompted(fn (AgentPrompt $prompt) => str_contains($prompt->prompt, 'used recently'));
    }

    public function test_a_preview_without_a_key_writes_nothing(): void
    {
        Storage::fake('local');
        config(['ai.providers.anthropic.key' => null]);
        PuzzleAgent::fake()->preventStrayPrompts();

        $this->artisan('puzzles:preview')->assertFailed();

        $this->assertSame([], Storage::disk('local')->allFiles());
        PuzzleAgent::assertNeverPrompted();
    }

    public function test_the_schedule_runs_hourly_in_the_evening_and_outlasts_a_full_run(): void
    {
        config(['blokpuzzel.days_ahead' => 14]);
        $hours = [];

        for ($hour = 0; $hour < 24; $hour++) {
            $this->travelTo(Date::parse('2026-12-29')->setTime($hour, 5));
            $event = $this->scheduledDesign();

            if ($event->isDue($this->app) && $event->filtersPass($this->app)) {
                $hours[] = $hour;
            }
        }

        $this->assertSame([18, 19, 20, 21, 22, 23], $hours);
        $this->assertTrue($event->withoutOverlapping);
        // Fourteen puzzles of three attempts of five minutes each.
        $this->assertGreaterThan(14 * 3 * 5, $event->expiresAt);
    }

    /**
     * The schedule as a fresh process reads it: the time window is fixed when it is defined.
     */
    private function scheduledDesign(): Event
    {
        $this->app->forgetInstance(Schedule::class);
        ScheduleFacade::clearResolvedInstances();
        require base_path('routes/console.php');

        return collect($this->app->make(Schedule::class)->events())
            ->last(fn (Event $event) => str_contains((string) $event->command, 'puzzles:design'));
    }

    private function planned(string $date, string $name): DailyPuzzle
    {
        $design = (new PuzzleGenerator)->forDate(Date::parse($date));
        $puzzle = DailyPuzzle::store(Date::parse($date), $design, DailyPuzzle::SOURCE_GENERATOR);
        $puzzle->update(['name' => $name]);

        return $puzzle;
    }

    /**
     * @return array<string, string>
     */
    private function names(): array
    {
        return DailyPuzzle::query()->orderBy('date')->get()
            ->mapWithKeys(fn (DailyPuzzle $puzzle) => [$puzzle->date->toDateString() => $puzzle->name])
            ->all();
    }

    /**
     * @return array<string, mixed>
     */
    private function design(string $name): array
    {
        return [
            'name' => $name,
            'article' => 'de',
            'translations' => FigureNames::for('Slak'),
            'background' => 'meadow',
            'rows' => ['.AAB..', 'AABB.D', 'ACCB.D', 'CCDDDD'],
            'pieces' => [
                ['letter' => 'A', 'color' => 'orange'],
                ['letter' => 'B', 'color' => 'yellow'],
                ['letter' => 'C', 'color' => 'pink'],
                ['letter' => 'D', 'color' => 'white'],
            ],
            'eyes' => [['x' => 5.5, 'y' => 1.5]],
            'mouth' => [],
        ];
    }
}
