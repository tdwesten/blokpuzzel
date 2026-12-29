<?php

namespace Tests\Feature\Puzzles;

use App\Puzzles\PuzzleGenerator;
use Illuminate\Support\Facades\Date;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class PuzzleGeneratorTest extends TestCase
{
    /**
     * Made with the script in the design, so the app and the design show the same puzzle.
     *
     * @return array<string, array{string, string, string, list<string>, string, list<int>}>
     */
    public static function puzzlesFromTheDesign(): array
    {
        $dot = '.';

        return [
            'a cat' => ['2026-12-29', 'Kat', 'night', ['A'.str_repeat($dot, 3).'B', 'AACBB', 'ECCBB', 'ECCDD', '.DDD.'], 'pink,yellow,white,orange,green', [1, 1, 3, 2, 2]],
            'a heart' => ['2026-12-30', 'Hart', 'sky', ['.HG.CC.', 'EHGGCCD', 'EEFFCDD', '.EFABB.', '..AAB..', str_repeat($dot, 3).'A'.str_repeat($dot, 3)], 'purple,pink,green,yellow,orange,white,red,blue', [1, 1, 3, 1, 2, 3, 0, 0]],
            'a tree at night' => ['2027-01-03', 'Boom', 'night', ['..E..', '.EEB.', 'DDEBB', '.DAA.', 'DDACC', '..A..'], 'red,pink,white,orange,mint', [1, 0, 0, 3, 3]],
            'a tree at sunset' => ['2027-02-14', 'Boom', 'sunset', ['..B..', '.ABB.', 'AAACC', '.ADC.', 'EEDDD', '..D..'], 'mint,green,blue,purple,yellow', [2, 1, 0, 3, 0]],
        ];
    }

    /**
     * @param  list<string>  $map
     * @param  list<int>  $rotations
     */
    #[DataProvider('puzzlesFromTheDesign')]
    public function test_it_makes_the_same_puzzle_as_the_design(string $date, string $name, string $theme, array $map, string $colors, array $rotations): void
    {
        $puzzle = (new PuzzleGenerator)->forDate(Date::parse($date));

        $this->assertSame($name, $puzzle->name);
        $this->assertSame($theme, $puzzle->theme->value);
        $this->assertSame($map, $puzzle->map);
        $this->assertSame($colors, implode(',', array_column($puzzle->colors, 'value')));
        $this->assertSame($rotations, $puzzle->rotations);
    }

    public function test_every_day_of_two_years_can_be_played(): void
    {
        $generator = new PuzzleGenerator;

        for ($day = 0; $day < 730; $day++) {
            $date = Date::parse('2026-12-29')->addDays($day);

            $this->assertSame([], $generator->forDate($date)->problems(), $date->toDateString());
        }
    }
}
