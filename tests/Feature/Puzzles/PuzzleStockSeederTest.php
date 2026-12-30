<?php

namespace Tests\Feature\Puzzles;

use App\Models\DailyPuzzle;
use App\Puzzles\PuzzleGenerator;
use Database\Seeders\PuzzleStockSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Date;
use Tests\TestCase;

class PuzzleStockSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_fills_the_fourteen_days_from_tomorrow_and_keeps_what_is_there(): void
    {
        $this->travelTo(Date::parse('2026-12-29 10:00'));
        $date = Date::parse('2027-01-02');
        $kept = DailyPuzzle::store($date, (new PuzzleGenerator)->forDate($date), DailyPuzzle::SOURCE_GENERATOR);

        $this->seed(PuzzleStockSeeder::class);
        $this->seed(PuzzleStockSeeder::class);

        $puzzles = DailyPuzzle::query()->orderBy('date')->get();
        $this->assertSame(
            array_map(fn (int $days) => Date::today()->addDays($days)->toDateString(), range(1, 14)),
            $puzzles->map(fn (DailyPuzzle $puzzle) => $puzzle->date->toDateString())->all(),
        );
        $this->assertSame($kept->name, $puzzles->firstWhere('id', $kept->id)?->name);
        $this->assertSame(DailyPuzzle::SOURCE_GENERATOR, $puzzles->firstWhere('id', $kept->id)?->source);
        $this->assertCount(14, $puzzles->pluck('name')->unique());
        $this->assertSame([], $puzzles->filter(fn (DailyPuzzle $puzzle) => count($puzzle->translations ?? []) !== 4)->all());
    }
}
