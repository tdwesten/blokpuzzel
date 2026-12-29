<?php

namespace App\Http\Requests\Families;

use App\Enums\BlockColor;
use App\Families\CurrentPlayer;
use App\Models\Family;
use App\Models\Player;
use Closure;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

/**
 * Somebody new in a family. Without a color they get the first free one.
 */
class AddPlayerRequest extends FormRequest
{
    use BroughtProgress;

    private ?Family $family = null;

    public function authorize(CurrentPlayer $currentPlayer): bool
    {
        // Adding somebody next to you is always in your own family, also after trying another family's code.
        $own = $this->routeIs('family.players.add') ? $currentPlayer->get()?->family : null;
        $this->family = $own ?? $currentPlayer->family();

        return $this->family !== null;
    }

    public function family(): Family
    {
        return $this->family ?? abort(403);
    }

    /**
     * One at a time per family, and checked again inside the lock: somebody else may have taken the name,
     * the color or the last place since this request was validated.
     */
    public function createPlayer(): Player
    {
        return Cache::lock("family:{$this->family()->id}:players", 10)->block(5, function (): Player {
            Validator::make($this->all(), $this->rules(), $this->messages())->validate();

            return $this->family()->players()->create([
                'name' => $this->validated('name'),
                'color' => $this->validated('color') ?? $this->family()->firstFreeColor(),
            ]);
        });
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'name' => ['bail', 'required', 'string', 'max:20', $this->thereIsRoom(...), $this->nameIsFree(...)],
            'color' => [
                'sometimes',
                Rule::enum(BlockColor::class)->only(BlockColor::forPlayers()),
                Rule::unique('players')->where('family_id', $this->family()->id),
            ],
            ...$this->progressRules(),
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'name.required' => $this->routeIs('family.players.add')
                ? 'Vul een voornaam in.'
                : 'Vul je voornaam in, dan kun je verder.',
            'name.max' => 'Een naam heeft hooguit 20 letters.',
            'color.*' => 'Deze kleur is net gekozen. Kies een andere.',
        ];
    }

    private function nameIsFree(string $attribute, string $value, Closure $fail): void
    {
        $taken = $this->family()->players()->get()
            ->contains(fn (Player $player) => mb_strtolower($player->name) === mb_strtolower(trim($value)));

        if ($taken) {
            $fail("Jullie hebben al een {$value}. Zet er een letter achter, zoals {$value} J.");
        }
    }

    private function thereIsRoom(string $attribute, string $value, Closure $fail): void
    {
        if ($this->family()->isFull()) {
            $fail('Jullie huis is vol. Er passen zes blokjes in.');
        }
    }
}
