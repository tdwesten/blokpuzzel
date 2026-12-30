<?php

namespace App\Models;

use App\Enums\BlockColor;
use Database\Factories\PlayerFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Somebody in a family: a name and a color, nothing else.
 *
 * @property int $id
 * @property int $family_id
 * @property string $name
 * @property BlockColor $color
 * @property list<string> $figures
 * @property Family $family
 */
#[Fillable(['name', 'color', 'figures'])]
class Player extends Model
{
    /** @use HasFactory<PlayerFactory> */
    use HasFactory;

    /** The fixed puzzles, see resources/js/lib/blokpuzzel/levels.ts. */
    public const FIGURES = ['huis', 'vis', 'raket', 'boot', 'robot', 'dino'];

    /** @var array<string, mixed> */
    protected $attributes = ['figures' => '[]'];

    /**
     * @return BelongsTo<Family, $this>
     */
    public function family(): BelongsTo
    {
        return $this->belongsTo(Family::class);
    }

    /**
     * @return HasMany<Solve, $this>
     */
    public function solves(): HasMany
    {
        return $this->hasMany(Solve::class);
    }

    public function hasSolved(DailyPuzzle $puzzle): bool
    {
        return $this->solves()->where('daily_puzzle_id', $puzzle->id)->exists();
    }

    /**
     * Adds what was built on this device before the player was known.
     *
     * @param  list<string>  $figures
     */
    public function bringAlong(array $figures, bool $solvedToday): void
    {
        $this->update(['figures' => array_values(array_unique([...$this->figures, ...$figures]))]);

        if ($solvedToday) {
            $this->solve(DailyPuzzle::today());
        }
    }

    /**
     * Puts the block of this puzzle on the tower, and tells whether it is a new one.
     */
    public function solve(DailyPuzzle $puzzle): bool
    {
        return $this->solves()->createOrFirst(['daily_puzzle_id' => $puzzle->id])->wasRecentlyCreated;
    }

    /**
     * @return array{id: int, name: string, color: string}
     */
    public function toCard(): array
    {
        return ['id' => $this->id, 'name' => $this->name, 'color' => $this->color->value];
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return ['color' => BlockColor::class, 'figures' => 'array'];
    }
}
