<?php

namespace App\Models;

use App\Enums\BlockColor;
use Database\Factories\FamilyFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $name
 * @property string $code
 * @property Carbon $created_at
 */
#[Fillable(['name', 'code'])]
class Family extends Model
{
    /** @use HasFactory<FamilyFactory> */
    use HasFactory;

    /** The house on the family screens has room for six blocks. */
    public const MAX_PLAYERS = 6;

    /**
     * @return HasMany<Player, $this>
     */
    public function players(): HasMany
    {
        return $this->hasMany(Player::class)->orderBy('id');
    }

    public function isFull(): bool
    {
        return $this->players()->count() >= self::MAX_PLAYERS;
    }

    public function firstFreeColor(): BlockColor
    {
        $taken = $this->players()->pluck('color')->all();

        foreach (BlockColor::forPlayers() as $color) {
            if (! in_array($color, $taken, true)) {
                return $color;
            }
        }

        return BlockColor::Pink;
    }

    /**
     * The three words of the code.
     *
     * @return list<string>
     */
    public function codeWords(): array
    {
        return str_split($this->code, 3);
    }
}
