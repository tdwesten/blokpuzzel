<?php

namespace App\Http\Requests\Families;

use App\Models\Player;
use Illuminate\Validation\Rule;

/**
 * What was built on this device before the player was known, sent along when somebody starts or joins a family.
 */
trait BroughtProgress
{
    /**
     * @return array<string, list<mixed>>
     */
    protected function progressRules(): array
    {
        return [
            'figures' => ['array'],
            'figures.*' => ['string', Rule::in(Player::FIGURES)],
            'solved_today' => ['boolean'],
        ];
    }

    public function bringAlong(Player $player): void
    {
        $player->bringAlong(array_values($this->input('figures', [])), $this->boolean('solved_today'));
    }
}
