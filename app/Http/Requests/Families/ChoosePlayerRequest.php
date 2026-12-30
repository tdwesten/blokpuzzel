<?php

namespace App\Http\Requests\Families;

use App\Families\CurrentPlayer;
use App\Models\Player;
use Illuminate\Foundation\Http\FormRequest;

class ChoosePlayerRequest extends FormRequest
{
    use BroughtProgress;

    public function authorize(CurrentPlayer $currentPlayer): bool
    {
        $player = $this->route('player');

        return $player instanceof Player && $currentPlayer->family()?->id === $player->family_id;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return $this->progressRules();
    }
}
