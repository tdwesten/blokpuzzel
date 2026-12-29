<?php

namespace Tests\Feature\Puzzles;

use App\Ai\Agents\PuzzleAgent;
use App\Models\DailyPuzzle;
use App\Puzzles\FigureNames;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Date;
use Laravel\Ai\Prompts\AgentPrompt;
use Tests\TestCase;

class DesignPuzzleTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        // One day ahead here; filling several is covered in PlanPuzzlesTest.
        config(['ai.providers.anthropic.key' => 'test-key', 'blokpuzzel.days_ahead' => 1]);
        $this->travelTo(Date::parse('2026-12-29 18:05'));
    }

    public function test_the_agent_designs_the_puzzle_of_tomorrow(): void
    {
        PuzzleAgent::fake([$this->snail()]);

        $this->artisan('puzzles:design')->assertSuccessful();

        $puzzle = DailyPuzzle::query()->sole();
        $this->assertSame('2026-12-30', $puzzle->date->toDateString());
        $this->assertSame('de slak', $puzzle->full_name);
        $this->assertSame(['orange', 'yellow', 'pink', 'white'], $puzzle->colors);
        $this->assertSame(DailyPuzzle::SOURCE_AGENT, $puzzle->source);
        $this->assertSame(FigureNames::for('Slak'), $puzzle->translations);
    }

    public function test_it_does_nothing_when_there_already_is_a_puzzle(): void
    {
        PuzzleAgent::fake([$this->snail()]);

        $this->artisan('puzzles:design')->assertSuccessful();
        $this->artisan('puzzles:design')->assertSuccessful();

        PuzzleAgent::assertPromptedTimes(1);
    }

    public function test_the_agent_hears_what_is_wrong_and_tries_again(): void
    {
        $broken = $this->snail();
        $broken['rows'][3] = 'CCDDDA';

        PuzzleAgent::fake([$broken, $this->snail()]);

        $this->artisan('puzzles:design')->assertSuccessful();

        PuzzleAgent::assertPrompted(fn (AgentPrompt $prompt) => str_contains($prompt->prompt, 'Piece A is not one connected shape'));
        $this->assertDatabaseCount('daily_puzzles', 1);
    }

    public function test_the_agent_hears_that_a_translation_is_missing(): void
    {
        $incomplete = $this->snail();
        unset($incomplete['translations']['de']);
        PuzzleAgent::fake([$incomplete, $this->snail()]);

        $this->artisan('puzzles:design')->assertSuccessful();

        PuzzleAgent::assertPrompted(fn (AgentPrompt $prompt) => str_contains($prompt->prompt, 'The translation "de" needs'));
        $this->assertDatabaseCount('daily_puzzles', 1);
    }

    public function test_it_does_not_repeat_a_recent_figure(): void
    {
        PuzzleAgent::fake([$this->snail(), $this->snail(), [...$this->snail(), 'name' => 'Kikker']]);

        $this->artisan('puzzles:design 2026-12-30')->assertSuccessful();
        $this->artisan('puzzles:design 2026-12-31')->assertSuccessful();

        $this->assertSame(['Slak', 'Kikker'], DailyPuzzle::query()->orderBy('date')->pluck('name')->all());
    }

    public function test_the_app_makes_the_puzzle_when_the_agent_keeps_failing(): void
    {
        PuzzleAgent::fake(fn () => [...$this->snail(), 'eyes' => []]);

        $this->artisan('puzzles:design')->assertFailed();
        $this->assertDatabaseCount('daily_puzzles', 0);

        $this->travelTo(Date::parse('2026-12-30 08:00'));
        $this->get(route('play'))->assertOk();

        $this->assertSame(DailyPuzzle::SOURCE_GENERATOR, DailyPuzzle::query()->sole()->source);
    }

    public function test_without_an_api_key_the_agent_is_not_asked(): void
    {
        config(['ai.providers.anthropic.key' => null]);
        PuzzleAgent::fake()->preventStrayPrompts();

        $this->artisan('puzzles:design')->assertSuccessful();

        PuzzleAgent::assertNeverPrompted();
    }

    /**
     * @return array<string, mixed>
     */
    private function snail(): array
    {
        return [
            'name' => 'Slak',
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
