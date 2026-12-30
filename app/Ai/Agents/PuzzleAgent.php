<?php

namespace App\Ai\Agents;

use App\Enums\BlockColor;
use App\Enums\PuzzleTheme;
use App\Puzzles\FigureNames;
use Illuminate\Contracts\JsonSchema\JsonSchema;
use Laravel\Ai\Attributes\MaxTokens;
use Laravel\Ai\Attributes\Timeout;
use Laravel\Ai\Contracts\Agent;
use Laravel\Ai\Contracts\HasProviderOptions;
use Laravel\Ai\Contracts\HasStructuredOutput;
use Laravel\Ai\Enums\Lab;
use Laravel\Ai\Promptable;
use Stringable;

#[MaxTokens(16000)]
#[Timeout(300)]
class PuzzleAgent implements Agent, HasProviderOptions, HasStructuredOutput
{
    use Promptable;

    public function instructions(): Stringable|string
    {
        $colors = implode("\n", array_map(
            fn (PuzzleTheme $theme) => "- {$theme->value}: ".implode(', ', array_column($theme->pieceColors(), 'value')),
            PuzzleTheme::cases(),
        ));

        return <<<PROMPT
            You design the daily puzzle of Blokpuzzel, a Dutch game for children from about four years old who play with their family.
            The player sees the empty outline of a figure and drags colored block pieces into it. When it is done, the figure opens its eyes.

            Think of one cheerful figure that a young child recognizes from its outline alone: an animal, a vehicle, food, a plant, a toy or something from the season. Never anything scary, violent, religious, political or from an existing brand, film or game.

            Draw it on a grid:
            - At most 8 rows and 8 columns, and use most of that space or a compact 5 by 5. All rows have the same length.
            - A dot is empty. Every other cell has the capital letter of the piece it belongs to, starting with A and without skipping letters.
            - 4 to 9 pieces of 1 to 6 cells. Prefer 3 to 5 cells, and use at most one piece of a single cell.
            - The cells of a piece touch side by side, not only at a corner. The same goes for the whole figure.
            - Vary the shapes of the pieces.

            Example, a cat:
            A...B
            AACBB
            ECCBB
            ECCDD
            .DDD.
            Eyes at x 1.5, y 2.3 and x 3.5, y 2.3. Mouth at x 2.5, y 3.2.

            Give the eyes and the mouth as x and y in cells, measured from the top left corner of the grid. They must be on filled cells of the head. Use one eye and no mouth for a figure seen from the side, and two eyes at the same height with a mouth below them for a figure seen from the front.

            Choose a background, and one color per piece from the list for that background. Pieces that touch must have different colors.
            {$colors}

            The name is one Dutch noun with a capital, such as Kat, with its correct article: "de" or "het".
            Also give the name of the figure in English (en, British), French (fr), Spanish (es, Spain) and German (de), under translations.
            - name: the bare noun with a capital, such as Cat, Chat, Gato, Katze.
            - full_name: the same noun with its definite article in the nominative, written as inside a sentence: "the cat", "le chat", "el gato", "die Katze". German nouns keep their capital.
            Use everyday words a child of five knows.
            Check your grid against these rules before you answer.
            PROMPT;
    }

    public function schema(JsonSchema $schema): array
    {
        $point = fn () => $schema->object([
            'x' => $schema->number()->required(),
            'y' => $schema->number()->required(),
        ]);

        $translation = fn () => $schema->object([
            'name' => $schema->string()->required(),
            'full_name' => $schema->string()->required(),
        ])->required();

        return [
            'name' => $schema->string()->required(),
            'article' => $schema->string()->enum(['de', 'het'])->required(),
            'translations' => $schema->object(array_combine(
                FigureNames::LANGUAGES,
                array_map(fn () => $translation(), FigureNames::LANGUAGES),
            ))->required(),
            'background' => $schema->string()->enum(array_column(PuzzleTheme::cases(), 'value'))->required(),
            'rows' => $schema->array()->items($schema->string())->required(),
            'pieces' => $schema->array()->items($schema->object([
                'letter' => $schema->string()->required(),
                'color' => $schema->string()->enum(array_column(BlockColor::cases(), 'value'))->required(),
            ]))->required(),
            'eyes' => $schema->array()->items($point())->required(),
            'mouth' => $schema->array()->items($point())->description('One point, or empty when the figure has no mouth.')->required(),
        ];
    }

    public function provider(): string
    {
        return (string) config('blokpuzzel.agent.provider');
    }

    public function model(): string
    {
        return (string) config('blokpuzzel.agent.model');
    }

    /**
     * @return array<string, mixed>
     */
    public function providerOptions(Lab|string $provider): array
    {
        // Drawing on a grid takes some thought, so ask for more than the default effort.
        return $provider === Lab::Anthropic || $provider === Lab::Anthropic->value
            ? ['output_config' => ['effort' => 'high']]
            : [];
    }
}
