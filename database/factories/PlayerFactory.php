<?php

namespace Database\Factories;

use App\Enums\BlockColor;
use App\Models\Family;
use App\Models\Player;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Player>
 */
class PlayerFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'family_id' => Family::factory(),
            'name' => fake()->unique()->firstName(),
            'color' => fake()->unique()->randomElement(BlockColor::forPlayers()),
        ];
    }
}
