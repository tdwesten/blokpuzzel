<?php

namespace App\Families;

use App\Models\Family;
use App\Models\Player;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cookie;

/**
 * Remembers who plays on this device. There are no accounts: whoever has the family code picks their own block.
 */
class CurrentPlayer
{
    private const COOKIE = 'blokpuzzel_player';

    private const JOINING = 'joining_family_id';

    private const ADDED_HERE = 'players_added_here';

    public function __construct(private readonly Request $request) {}

    public function get(): ?Player
    {
        $id = $this->request->cookie(self::COOKIE);

        return is_numeric($id) ? Player::query()->with('family')->find((int) $id) : null;
    }

    public function set(Player $player): void
    {
        Cookie::queue(Cookie::forever(self::COOKIE, (string) $player->id));
        $this->request->session()->forget(self::JOINING);
    }

    public function rememberAddedHere(Player $player): void
    {
        $this->request->session()->push(self::ADDED_HERE, $player->id);
    }

    /**
     * Who was added on this device besides the current player.
     *
     * @return list<int>
     */
    public function addedHere(): array
    {
        return array_values($this->request->session()->get(self::ADDED_HERE, []));
    }

    /**
     * The code was right: this device may now choose who it is in this family.
     */
    public function startJoining(Family $family): void
    {
        $this->request->session()->put(self::JOINING, $family->id);
    }

    /**
     * The family this device may choose a player in: the one it is joining, or else its own.
     */
    public function family(): ?Family
    {
        $joining = $this->request->session()->get(self::JOINING);

        return (is_numeric($joining) ? Family::query()->find((int) $joining) : null) ?? $this->get()?->family;
    }
}
