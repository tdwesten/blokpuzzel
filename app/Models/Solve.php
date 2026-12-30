<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * One block in somebody's tower: a daily puzzle they finished.
 *
 * @property int $player_id
 * @property int $daily_puzzle_id
 * @property DailyPuzzle $puzzle
 */
#[Fillable(['daily_puzzle_id'])]
class Solve extends Model
{
    /**
     * @return BelongsTo<DailyPuzzle, $this>
     */
    public function puzzle(): BelongsTo
    {
        return $this->belongsTo(DailyPuzzle::class, 'daily_puzzle_id');
    }
}
