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
            'name.required' => __('family.name_required'),
            'name.max' => __('family.name_max'),
            'family_name.required' => __('family.family_name_required'),
            'family_name.max' => __('family.family_name_max'),
            'color.*' => __('family.pick_block'),
        ];
    }
}
