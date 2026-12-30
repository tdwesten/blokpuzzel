<?php

namespace App\Puzzles;

use App\Enums\PuzzleTheme;
use Carbon\CarbonInterface;
use LogicException;

/**
 * Makes a puzzle without AI, for days when the agent has none ready. The same date always gives the same puzzle.
 */
class PuzzleGenerator
{
    /** Name, name with article, shape, eyes and mouth. */
    private const FIGURES = [
        ['Eend', 'de eend', ['.##....', '###....', '.##...#', '.######', '.######', '..####.'], [[1.9, .9]], null],
        ['Auto', 'de auto', ['..###..', '.#####.', '#######', '#######', '.#...#.'], [[2.7, 1.5], [4.3, 1.5]], [3.5, 2.4]],
        ['Spook', 'het spook', ['.###.', '#####', '#####', '#####', '#####', '#.#.#'], [[1.6, 1.8], [3.4, 1.8]], [2.5, 2.7]],
        ['Boom', 'de boom', ['..#..', '.###.', '#####', '.###.', '#####', '..#..'], [[1.95, 2.5], [3.05, 2.5]], [2.5, 3.3]],
        ['Krab', 'de krab', ['#.....#', '##...##', '.#####.', '.#####.', '##...##'], [[2.5, 2.5], [4.5, 2.5]], [3.5, 3.2]],
        ['Giraf', 'de giraf', ['.##....', '###....', '..#....', '..#....', '..####.', '..#####', '..#..#.', '..#..#.'], [[1.9, 1.0]], null],
        ['Ster', 'de ster', ['...#...', '..###..', '#######', '.#####.', '.#####.', '##...##'], [[2.7, 2.5], [4.3, 2.5]], [3.5, 3.3]],
        ['Slak', 'de slak', ['.###...', '#####.#', '#####.#', '#######', '.######'], [[6.5, 1.5]], null],
        ['Kroon', 'de kroon', ['#..#..#', '##.#.##', '#######', '#######', '#######'], [[2.5, 3.0], [4.5, 3.0]], [3.5, 3.8]],
        ['Hond', 'de hond', ['#....##.', '#....###', '#######.', '.######.', '.#....#.'], [[5.9, .9]], null],
        ['Cactus', 'de cactus', ['..##...', '..##..#', '#.##..#', '#.#####', '####...', '..##...', '..##...'], [[2.55, 1.5], [3.45, 1.5]], [3.0, 2.3]],
        ['Walvis', 'de walvis', ['.....#.#', '.....###', '.####.#.', '#######.', '#######.', '.#####..'], [[1.5, 3.5]], null],
        ['Kat', 'de kat', ['#...#', '#####', '#####', '#####', '.###.'], [[1.5, 2.3], [3.5, 2.3]], [2.5, 3.2]],
        ['Hart', 'het hart', ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'], [[2.4, 2.0], [4.6, 2.0]], [3.5, 2.9]],
    ];

    /** One letter per piece in the map, which also limits how many pieces a figure can have. */
    private const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

    private int $seed = 0;

    public function forDate(CarbonInterface $date): PuzzleDesign
    {
        $day = intdiv((int) strtotime($date->toDateString().'T00:00:00Z'), 86400);
        $this->seed = ($day * 2654435761) & 0xFFFFFFFF;

        [$name, $fullName, $shape, $eyes, $mouth] = self::FIGURES[$day % count(self::FIGURES)];
        $themes = PuzzleTheme::cases();
        $theme = $themes[($day + intdiv($day, count(self::FIGURES)) + 2) % count($themes)];

        $map = array_map(fn (string $row) => str_repeat('.', strlen($row)), $shape);
        $pieces = $this->cut($shape);

        foreach ($pieces as $index => $cells) {
            $letter = self::LETTERS[$index] ?? throw new LogicException("The figure {$name} has more pieces than there are letters.");

            foreach ($cells as [$row, $column]) {
                $map[$row] = substr_replace($map[$row], $letter, $column, 1);
            }
        }

        $order = array_map(fn ($color) => [$this->random(), $color], $theme->pieceColors());
        usort($order, fn (array $a, array $b) => $a[0] <=> $b[0]);

        return new PuzzleDesign(
            name: $name,
            fullName: $fullName,
            theme: $theme,
            map: array_values($map),
            colors: array_map(fn (int $index) => $order[$index % count($order)][1], array_keys($pieces)),
            rotations: array_map(fn () => (int) floor($this->random() * 4), $pieces),
            eyes: $eyes,
            mouth: $mouth,
            translations: FigureNames::for($name),
        );
    }

    /**
     * Cuts a shape into pieces of 2 to 5 cells, trying until there are no awkward leftovers.
     *
     * @param  list<string>  $shape
     * @return list<list<array{int, int}>>
     */
    private function cut(array $shape): array
    {
        $cells = [];

        foreach ($shape as $row => $line) {
            foreach (str_split($line) as $column => $character) {
                if ($character === '#') {
                    $cells[] = [$row, $column];
                }
            }
        }

        $best = [];
        $lowest = PHP_INT_MAX;

        for ($attempt = 0; $attempt < 300 && $lowest > 0; $attempt++) {
            $pieces = $this->cutOnce($cells);
            $sizes = array_map(count(...), $pieces);
            $penalty = count(array_filter($sizes, fn (int $size) => $size < 2)) * 10
                + max(0, count(array_filter($sizes, fn (int $size) => $size < 3)) - 1) * 3
                + max(0, count($pieces) - 8) * 5;

            if ($penalty < $lowest) {
                [$best, $lowest] = [$pieces, $penalty];
            }
        }

        return $best;
    }

    /**
     * @param  list<array{int, int}>  $cells
     * @return list<list<array{int, int}>>
     */
    private function cutOnce(array $cells): array
    {
        $free = [];

        foreach ($cells as $cell) {
            $free[implode(',', $cell)] = $cell;
        }

        $pieces = [];

        while ($free !== []) {
            // Start where the fewest neighbors are left, so no single cell stays behind.
            $starts = array_map(fn (array $cell) => [count($this->freeNeighbors($cell, $free)) + $this->random() * .9, $cell], array_values($free));
            usort($starts, fn (array $a, array $b) => $a[0] <=> $b[0]);

            $start = $starts[0][1];
            $piece = [$start];
            $target = 3 + (int) floor($this->random() * 3);
            unset($free[implode(',', $start)]);

            while (count($piece) < $target) {
                $options = array_merge(...array_map(fn (array $cell) => $this->freeNeighbors($cell, $free), $piece));

                if ($options === []) {
                    break;
                }

                $next = $options[(int) floor($this->random() * count($options))];
                $piece[] = $next;
                unset($free[implode(',', $next)]);
            }

            $pieces[] = $piece;
        }

        return $pieces;
    }

    /**
     * @param  array{int, int}  $cell
     * @param  array<string, array{int, int}>  $free
     * @return list<array{int, int}>
     */
    private function freeNeighbors(array $cell, array $free): array
    {
        [$row, $column] = $cell;

        return array_values(array_filter(
            [[$row - 1, $column], [$row + 1, $column], [$row, $column - 1], [$row, $column + 1]],
            fn (array $neighbor) => isset($free[implode(',', $neighbor)]),
        ));
    }

    /**
     * Mulberry32: a small random generator that gives the same series for the same seed.
     */
    private function random(): float
    {
        $this->seed = ($this->seed + 0x6D2B79F5) & 0xFFFFFFFF;
        $a = $this->seed;
        $t = $this->multiply($a ^ ($a >> 15), 1 | $a);
        $t = (($t + $this->multiply($t ^ ($t >> 7), 61 | $t)) & 0xFFFFFFFF) ^ $t;

        return ($t ^ ($t >> 14)) / 4294967296;
    }

    /**
     * Multiplies two 32-bit numbers and keeps the lowest 32 bits, without overflowing PHP's integers.
     */
    private function multiply(int $a, int $b): int
    {
        return ((($a >> 16) * $b & 0xFFFF) * 0x10000 + ($a & 0xFFFF) * $b) & 0xFFFFFFFF;
    }
}
