<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

/**
 * One device that wants to hear about the new puzzle, of a player or of a guest.
 *
 * @property int $id
 * @property string $endpoint
 * @property string $public_key
 * @property string $auth_token
 * @property int|null $player_id
 * @property string $locale The language of the device when it last registered.
 * @property string|null $last_notified_on The day (YYYY-MM-DD) of the last notification.
 */
#[Fillable(['endpoint', 'public_key', 'auth_token', 'player_id', 'locale'])]
class PushSubscription extends Model
{
    /** A phone, a tablet, a computer and some room to spare. */
    public const MAX_PER_PLAYER = 10;

    /**
     * Takes the right to notify this device on that day. Only the first to ask gets it.
     */
    public function claim(string $day): bool
    {
        return self::query()
            ->whereKey($this->getKey())
            ->where(fn ($query) => $query->whereNull('last_notified_on')->orWhere('last_notified_on', '<', $day))
            ->update(['last_notified_on' => $day]) === 1;
    }
}
