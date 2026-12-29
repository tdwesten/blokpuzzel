<?php

namespace App\Models;

use App\Enums\BlockColor;
use App\Enums\PuzzleTheme;
use App\Puzzles\PuzzleDesign;
use App\Puzzles\PuzzleGenerator;
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Date;

/**
 * The puzzle of one day, the same for everybody.
 *
 * @property int $id
 * @property Carbon $date
 * @property string $name
 * @property string $full_name
 * @property PuzzleTheme $theme
 * @property list<string> $map
 * @property list<string> $colors
 * @property list<int> $rotations
 * @property list<array{float, float}> $eyes
 * @property array{float, float}|null $mouth
 * @property string $source
 * @property array<string, array{name?: string, full_name?: string}>|null $translations
 */
#[Fillable(['date', 'name', 'full_name', 'theme', 'map', 'colors', 'rotations', 'eyes', 'mouth', 'source', 'translations'])]
class DailyPuzzle extends Model
{
    public const SOURCE_AGENT = 'agent';

    public const SOURCE_GENERATOR = 'generator';

    private const REMEMBERED_FIGURES = 60;

    /**
     * Today's puzzle. If the agent did not make one, the generator does, and it stays that way all day.
     */
    public static function today(): self
    {
        $today = Date::today();

        return self::query()->whereDate('date', $today)->first()
            ?? self::store($today, app(PuzzleGenerator::class)->forDate($today), self::SOURCE_GENERATOR);
    }

    /**
     * Yesterday's puzzle during the first hour of a new day, so somebody who started before midnight
     * still gets that block.
     */
    public static function justEnded(): ?self
    {
        return Date::now()->hour === 0
            ? self::query()->whereDate('date', Date::yesterday())->first()
            : null;
    }

    /**
     * The figures a new puzzle may not repeat: everything planned from today on and the last ones played.
     *
     * @return Collection<int, string>
     */
    public static function figuresToAvoid(): Collection
    {
        $today = Date::today()->toDateString();
        $played = self::query()->where('date', '<', $today)->latest('date')->limit(self::REMEMBERED_FIGURES)->pluck('name');
        $planned = self::query()->where('date', '>=', $today)->orderBy('date')->pluck('name');

        return $played->reverse()->concat($planned)->unique()->values();
    }

    /**
     * Keeps the puzzle that day already has, if any.
     */
    public static function store(CarbonInterface $date, PuzzleDesign $design, string $source): self
    {
        return self::query()->createOrFirst(['date' => $date->toDateString()], self::attributesFrom($design, $source));
    }

    /**
     * Puts another puzzle on that day. Only for days nobody has played yet: solves point to the same row.
     */
    public static function replace(CarbonInterface $date, PuzzleDesign $design, string $source): self
    {
        return self::query()->updateOrCreate(['date' => $date->toDateString()], self::attributesFrom($design, $source));
    }

    /**
     * @return array<string, mixed>
     */
    private static function attributesFrom(PuzzleDesign $design, string $source): array
    {
        return [
            'name' => $design->name,
            'full_name' => $design->fullName,
            'theme' => $design->theme,
            'map' => $design->map,
            'colors' => array_map(fn (BlockColor $color) => $color->value, $design->colors),
            'rotations' => $design->rotations,
            'eyes' => $design->eyes,
            'mouth' => $design->mouth,
            'source' => $source,
            'translations' => $design->translations ?: null,
        ];
    }

    /**
     * How the game refers to this puzzle.
     */
    public function gameId(): string
    {
        return 'dag-'.$this->date->toDateString();
    }

    /**
     * The name in a language; Dutch when this puzzle has no translation for it.
     *
     * @return array{name: string, fullName: string}
     */
    public function namesIn(string $locale): array
    {
        $name = $this->translations[$locale]['name'] ?? null;
        $fullName = $this->translations[$locale]['full_name'] ?? null;

        return filled($name) && filled($fullName)
            ? ['name' => $name, 'fullName' => $fullName]
            : ['name' => $this->name, 'fullName' => $this->full_name];
    }

    /**
     * The puzzle as the game expects it: see the Puzzle type in resources/js/lib/blokpuzzel/types.ts.
     *
     * @return array<string, mixed>
     */
    public function toGame(): array
    {
        return [
            'id' => $this->gameId(),
            'date' => $this->date->toDateString(),
            ...$this->namesIn(app()->getLocale()),
            'theme' => $this->theme->value,
            'map' => $this->map,
            'colors' => $this->colors,
            'rotations' => $this->rotations,
            'eyes' => $this->eyes,
            'mouth' => $this->mouth,
        ];
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'date' => 'date:Y-m-d',
            'theme' => PuzzleTheme::class,
            'map' => 'array',
            'colors' => 'array',
            'rotations' => 'array',
            'eyes' => 'array',
            'mouth' => 'array',
            'translations' => 'array',
        ];
    }
}
