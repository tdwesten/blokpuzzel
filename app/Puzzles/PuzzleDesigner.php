<?php

namespace App\Puzzles;

use App\Ai\Agents\PuzzleAgent;
use App\Enums\BlockColor;
use App\Enums\PuzzleTheme;
use App\Models\DailyPuzzle;
use Carbon\CarbonInterface;
use Closure;
use Illuminate\Support\Collection;

/**
 * Lets the agent think up a puzzle, and only accepts one that can be played.
 */
class PuzzleDesigner
{
    private const ATTEMPTS = 3;

    /**
     * @param  Collection<int, string>|null  $avoid  Figures to stay away from; by default those in the database.
     * @param  string|null  $model  Another model than the configured one.
     * @param  (Closure(int): void)|null  $attempting  Told the number of every attempt before it starts.
     *
     * @throws InvalidPuzzleException When the agent has not made a playable puzzle after a few attempts.
     */
    public function design(CarbonInterface $date, ?Collection $avoid = null, ?string $model = null, ?Closure $attempting = null): PuzzleDesign
    {
        $recent = $avoid ?? DailyPuzzle::figuresToAvoid();
        $task = "Design the puzzle for {$date->locale('en')->isoFormat('dddd D MMMM YYYY')}.";

        if ($recent->isNotEmpty()) {
            $task .= "\nThese figures were used recently, so choose another one: {$recent->implode(', ')}.";
        }

        $prompt = $task;
        $problems = [];

        for ($attempt = 1; $attempt <= self::ATTEMPTS; $attempt++) {
            if ($attempting) {
                $attempting($attempt);
            }

            $answer = PuzzleAgent::make()->prompt($prompt, model: $model)->toArray();
            $design = $this->fromAnswer($answer);
            $problems = $design?->problems() ?? ['The answer was incomplete.'];

            if ($design && $recent->contains(fn (string $name) => mb_strtolower($name) === mb_strtolower($design->name))) {
                $problems[] = "{$design->name} was used recently.";
            }

            if ($design && $problems === []) {
                return $design;
            }

            $prompt = $task
                ."\n\nYour previous design could not be used:\n".json_encode($answer)
                ."\n\nProblems:\n- ".implode("\n- ", $problems)
                ."\n\nFix these problems, or design another figure.";
        }

        throw new InvalidPuzzleException($problems);
    }

    /**
     * @param  array<string, mixed>  $answer
     */
    private function fromAnswer(array $answer): ?PuzzleDesign
    {
        $theme = PuzzleTheme::tryFrom((string) ($answer['background'] ?? ''));
        if (! $theme || ! isset($answer['name'], $answer['article'], $answer['rows'], $answer['eyes'])) {
            return null;
        }

        $name = trim((string) $answer['name']);
        $map = array_values(array_map(strval(...), $answer['rows']));
        $colors = $this->colorsFor($map, $answer['pieces'] ?? []);
        $points = fn (array $list) => array_values(array_map(fn (array $point) => [(float) $point['x'], (float) $point['y']], $list));

        return new PuzzleDesign(
            name: $name,
            fullName: $answer['article'].' '.mb_strtolower($name),
            theme: $theme,
            map: $map,
            colors: $colors,
            rotations: array_map(fn () => random_int(0, 3), $colors),
            eyes: $points($answer['eyes']),
            mouth: $points($answer['mouth'] ?? [])[0] ?? null,
            translations: $this->translationsFrom($answer['translations'] ?? null),
        );
    }

    /**
     * The colors in alphabetical order of the letters in the map. Nothing when the answer colors other
     * letters than the map has, so that colors never end up on the wrong piece.
     *
     * @param  list<string>  $map
     * @param  array<int, array<string, mixed>>  $pieces
     * @return list<BlockColor>
     */
    private function colorsFor(array $map, array $pieces): array
    {
        $byLetter = collect($pieces)->pluck('color', 'letter');
        $letters = collect(str_split(implode('', $map)))->reject(fn (string $cell) => $cell === '.')->unique()->sort();

        if ($byLetter->count() !== $letters->count()) {
            return [];
        }

        return array_values($letters
            ->map(fn (string $letter) => BlockColor::tryFrom((string) $byLetter->get($letter)))
            ->filter()
            ->all());
    }

    /**
     * @return array<string, array{name: string, full_name: string}> Only what is there; problems() tells what is missing.
     */
    private function translationsFrom(mixed $translations): array
    {
        $found = [];

        foreach (FigureNames::LANGUAGES as $language) {
            $name = data_get($translations, "{$language}.name");
            $fullName = data_get($translations, "{$language}.full_name");

            if (is_string($name) && is_string($fullName)) {
                $found[$language] = ['name' => trim($name), 'full_name' => trim($fullName)];
            }
        }

        return $found;
    }
}
