<?php

namespace App\Http\Requests\Families;

use App\Enums\BlockColor;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StartFamilyRequest extends FormRequest
{
    use BroughtProgress;

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'name' => ['bail', 'required', 'string', 'max:20'],
            'family_name' => ['required', 'string', 'max:30'],
            'color' => ['required', Rule::enum(BlockColor::class)->only(BlockColor::forPlayers())],
            ...$this->progressRules(),
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'name.required' => 'Vul je voornaam in, dan kun je verder.',
            'name.max' => 'Een naam heeft hooguit 20 letters.',
            'family_name.required' => 'Vul een naam voor je familie in, dan kun je verder.',
            'family_name.max' => 'Een familienaam heeft hooguit 30 letters.',
            'color.*' => 'Kies een blokje, dan kun je verder.',
        ];
    }
}
