<?php

namespace App\Puzzles;

use App\Enums\BlockColor;
use App\Enums\PuzzleTheme;

/**
 * One figure, cut into pieces. In the map every letter is a piece and a dot is empty,
 * so the map is also the solution.
 */
final readonly class PuzzleDesign
{
    public const MAX_SIZE = 8;

    public const MIN_PIECES = 4;

    public const MAX_PIECES = 9;

    public const MAX_PIECE_CELLS = 6;

    /**
     * @param  string  $name  The figure without article, such as "Kat".
     * @param  string  $fullName  The figure with article, such as "de kat".
     * @param  list<string>  $map
     * @param  list<BlockColor>  $colors  One per piece, in alphabetical order of the letters.
     * @param  list<int>  $rotations  Quarter turns per piece in the tray.
     * @param  list<array{float, float}>  $eyes  x and y in cells.
     * @param  array{float, float}|null  $mouth
     * @param  array<string, array{name: string, full_name: string}>  $translations  By language, besides Dutch.
     */
    public function __construct(
        public string $name,
        public string $fullName,
        public PuzzleTheme $theme,
        public array $map,
        public array $colors,
        public array $rotations,
        public array $eyes,
        public ?array $mouth,
        public array $translations = [],
    ) {}

    /**
     * Every reason why a child could not play this puzzle, in words the agent can act on.
     *
     * @return list<string>
     */
    public function problems(): array
    {
        $problems = [];

        if (! preg_match('/^\p{Lu}[\p{L} -]{1,19}$/u', $this->name)) {
            $problems[] = 'The name must be 2 to 20 letters and start with a capital.';
        }

        if (! preg_match('/^(de|het) [\p{L} -]{2,20}$/u', $this->fullName)) {
            $problems[] = 'The name needs the article "de" or "het".';
        }

        $problems = [...$problems, ...$this->translationProblems()];

        $width = strlen($this->map[0] ?? '');

        if ($width === 0 || count($this->map) > self::MAX_SIZE || $width > self::MAX_SIZE) {
            return [...$problems, 'The map must be between 1 by 1 and 8 by 8 cells.'];
        }

        foreach ($this->map as $row) {
            if (strlen($row) !== $width || ! preg_match('/^[A-Z.]+$/D', $row)) {
                return [...$problems, 'Every row must have the same length and use only capital letters and dots.'];
            }
        }

        $pieces = $this->pieces();

        if (count($pieces) < self::MIN_PIECES || count($pieces) > self::MAX_PIECES) {
            $problems[] = 'The figure must have 4 to 9 pieces, but it has '.count($pieces).'.';
        }

        foreach ($pieces as $letter => $cells) {
            if (count($cells) > self::MAX_PIECE_CELLS) {
                $problems[] = "Piece {$letter} has ".count($cells).' cells; the most is 6.';
            }

            if (! $this->isConnected($cells)) {
                $problems[] = "Piece {$letter} is not one connected shape: its cells must touch side by side.";
            }
        }

        if (! $this->isConnected(array_merge(...array_values($pieces)))) {
            $problems[] = 'The figure itself falls apart: all cells must be connected side by side.';
        }

        if (count($this->colors) !== count($pieces) || count($this->rotations) !== count($pieces)) {
            return [...$problems, 'Every piece needs exactly one color.'];
        }

        return [...$problems, ...$this->colorProblems(), ...$this->faceProblems()];
    }

    /**
     * @return array<string, list<array{int, int}>> Row and column of every cell, by letter.
     */
    public function pieces(): array
    {
        $pieces = [];

        foreach ($this->map as $row => $line) {
            foreach (str_split($line) as $column => $letter) {
                if ($letter !== '.') {
                    $pieces[$letter][] = [$row, $column];
                }
            }
        }

        ksort($pieces);

        return $pieces;
    }

    /**
     * Letters, spaces, hyphens and apostrophes only, so no markup gets through.
     *
     * @return list<string>
     */
    private function translationProblems(): array
    {
        $problems = [];
        $valid = fn (string $value, int $longest) => mb_strlen($value) <= $longest
            && preg_match('/^\p{L}[\p{L}\p{M} \'’-]+$/uD', $value) === 1;

        foreach (FigureNames::LANGUAGES as $language) {
            $name = $this->translations[$language]['name'] ?? '';
            $fullName = $this->translations[$language]['full_name'] ?? '';

            if (! $valid($name, 30) || ! $valid($fullName, 40)) {
                $problems[] = "The translation \"{$language}\" needs a name (2 to 30 letters) and a full_name (at most 40).";
            } elseif (mb_stripos($fullName, $name) === false || mb_strlen($fullName) <= mb_strlen($name)) {
                $problems[] = "The full_name in \"{$language}\" must be the name with its definite article.";
            }
        }

        return $problems;
    }

    /**
     * @return list<string>
     */
    private function colorProblems(): array
    {
        $problems = [];
        $colors = array_combine(array_keys($this->pieces()), $this->colors);

        foreach ($colors as $letter => $color) {
            if (! in_array($color, $this->theme->pieceColors(), true)) {
                $problems[] = "Piece {$letter} is {$color->value}, which does not show well on the {$this->theme->value} background.";
            }
        }

        foreach ($this->map as $row => $line) {
            foreach (str_split($line) as $column => $letter) {
                foreach ([$line[$column + 1] ?? '.', $this->map[$row + 1][$column] ?? '.'] as $neighbor) {
                    if ($letter !== '.' && $neighbor !== '.' && $neighbor !== $letter && $colors[$letter] === $colors[$neighbor]) {
                        $problems[] = "Pieces {$letter} and {$neighbor} touch and have the same color.";
                    }
                }
            }
        }

        return array_values(array_unique($problems));
    }

    /**
     * @return list<string>
     */
    private function faceProblems(): array
    {
        $problems = [];

        if (count($this->eyes) < 1 || count($this->eyes) > 2) {
            $problems[] = 'The figure needs 1 or 2 eyes.';
        }

        foreach ([...$this->eyes, ...($this->mouth ? [$this->mouth] : [])] as [$x, $y]) {
            if ($x < 0 || $y < 0 || ($this->map[(int) $y][(int) $x] ?? '.') === '.') {
                $problems[] = "The eye or mouth at x {$x}, y {$y} is not on a filled cell.";
            }
        }

        return $problems;
    }

    /**
     * @param  list<array{int, int}>  $cells
     */
    private function isConnected(array $cells): bool
    {
        $open = [];

        foreach ($cells as [$row, $column]) {
            $open["{$row},{$column}"] = true;
        }

        $queue = array_slice($cells, 0, 1);

        while ($cell = array_pop($queue)) {
            unset($open["{$cell[0]},{$cell[1]}"]);

            foreach ([[-1, 0], [1, 0], [0, -1], [0, 1]] as [$down, $right]) {
                $next = [$cell[0] + $down, $cell[1] + $right];

                if (isset($open["{$next[0]},{$next[1]}"])) {
                    $queue[] = $next;
                }
            }
        }

        return $open === [];
    }
}
