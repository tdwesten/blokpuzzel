<?php

namespace App\Puzzles;

use App\Enums\BlockColor;
use App\Enums\PuzzleTheme;
use Carbon\CarbonInterface;

/**
 * Draws finished puzzles on one HTML page that needs nothing else, to judge what a model comes up with.
 * The drawing and the colors follow the design; the game has its own in resources.
 */
class PuzzlePreview
{
    /**
     * @param  list<array{date: CarbonInterface, design: PuzzleDesign|null, attempts: int, problem: string|null}>  $results
     */
    public function html(string $model, int $asked, array $results): string
    {
        $made = count(array_filter(array_column($results, 'design')));
        $cards = implode("\n", array_map($this->card(...), $results));
        $title = e("Puzzles by {$model}");

        return <<<HTML
            <!doctype html>
            <html lang="nl">
            <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1">
            <title>{$title}</title>
            <style>
            body { margin: 0; padding: 24px; font-family: system-ui, sans-serif; background: #f4f4f8; color: #1d1d3a; }
            main { display: grid; gap: 16px; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); }
            article { border-radius: 16px; padding: 20px; }
            article h2 { margin: 0 0 4px; font-size: 20px; }
            article p { margin: 0 0 12px; font-size: 14px; }
            svg { display: block; width: 100%; height: auto; max-height: 320px; }
            </style>
            </head>
            <body>
            <h1>{$title}</h1>
            <p>{$made} of {$asked} puzzles made.</p>
            <main>
            {$cards}
            </main>
            </body>
            </html>
            HTML;
    }

    /**
     * @param  array{date: CarbonInterface, design: PuzzleDesign|null, attempts: int, problem: string|null}  $result
     */
    private function card(array $result): string
    {
        ['date' => $date, 'design' => $design, 'attempts' => $attempts] = $result;
        $meta = e("{$date->toDateString()}, attempts: {$attempts}");

        if (! $design) {
            return '<article style="background:#fff"><h2>No puzzle</h2><p>'.$meta.'</p><p>'.e($result['problem']).'</p></article>';
        }

        [$background, $slot, $cell, $ink] = $this->themeColors($design->theme);

        return '<article style="background:'.$background.';color:'.$ink.'">'
            .'<h2>'.e("{$design->name} ({$design->fullName})").'</h2><p>'.$meta.'</p>'
            .'<p>'.$this->names($design).'</p>'
            .$this->figure($design, $slot, $cell).'</article>';
    }

    private function names(PuzzleDesign $design): string
    {
        return implode('<br>', array_map(
            fn (string $language, array $names) => e("{$language}: {$names['name']}, {$names['full_name']}"),
            array_keys($design->translations),
            $design->translations,
        ));
    }

    private function figure(PuzzleDesign $design, string $slot, string $cell): string
    {
        $pieces = array_values($design->pieces());
        $all = array_merge(...$pieces);
        $width = strlen($design->map[0]) * 100;
        $height = count($design->map) * 100;

        $svg = '<svg viewBox="-10 -10 '.($width + 20).' '.($height + 20).'" role="img" aria-label="'.e($design->name).'">';
        $svg .= '<g fill="'.$slot.'">'.$this->shape($all, -7, -7, 114, 114, 24).'</g>';
        $svg .= '<g fill="'.$cell.'">'.implode('', array_map(fn (array $at) => $this->rect($at[1] * 100 + 5, $at[0] * 100 + 5, 90, 90, 16), $all)).'</g>';

        foreach ($pieces as $index => $cells) {
            $color = $this->pieceColor($design->colors[$index]);
            $studs = implode('', array_map(fn (array $at) => $this->rect($at[1] * 100 + 32, $at[0] * 100 + 27, 36, 36, 11), $cells));

            $svg .= '<g style="fill:color-mix(in srgb, '.$color.', #10104a 32%)">'.$this->shape($cells, 3, 9, 94, 88, 18).'</g>';
            $svg .= '<g fill="'.$color.'">'.$this->shape($cells, 3, 1, 94, 88, 18).'</g>';
            $svg .= '<g style="fill:color-mix(in srgb, '.$color.', #10104a 13%)">'.$studs.'</g>';
        }

        foreach ($design->eyes as [$x, $y]) {
            $svg .= '<circle class="eye" cx="'.($x * 100).'" cy="'.($y * 100).'" r="36" fill="#fff" stroke="#1d1d3a" stroke-width="7"/>';
            $svg .= '<circle cx="'.($x * 100 + 5).'" cy="'.($y * 100 - 5).'" r="16" fill="#1d1d3a"/>';
        }

        if ($design->mouth) {
            [$x, $y] = $design->mouth;
            $svg .= '<path class="mouth" d="M'.($x * 100 - 30).' '.($y * 100).'q30 30 60 0" fill="none" stroke="#1d1d3a" stroke-width="10" stroke-linecap="round"/>';
        }

        return $svg.'</svg>';
    }

    /**
     * The cells as one shape: a rounded square each, with the gaps between neighbors filled.
     *
     * @param  list<array{int, int}>  $cells  Row and column.
     */
    private function shape(array $cells, int $x, int $y, int $width, int $height, int $radius): string
    {
        $filled = [];

        foreach ($cells as [$row, $column]) {
            $filled["{$row},{$column}"] = true;
        }

        $svg = '';

        foreach ($cells as [$row, $column]) {
            $left = $column * 100;
            $top = $row * 100;
            $right = isset($filled[$row.','.($column + 1)]);
            $down = isset($filled[($row + 1).','.$column]);

            $svg .= $this->rect($left + $x, $top + $y, $width, $height, $radius);
            $svg .= $right ? $this->rect($left + 50, $top + $y, 100, $height, 0) : '';
            $svg .= $down ? $this->rect($left + $x, $top + 50, $width, 100, 0) : '';
            $svg .= $right && $down && isset($filled[($row + 1).','.($column + 1)]) ? $this->rect($left + 50, $top + 50, 100, 100, 0) : '';
        }

        return $svg;
    }

    private function rect(int $x, int $y, int $width, int $height, int $radius): string
    {
        return "<rect x=\"{$x}\" y=\"{$y}\" width=\"{$width}\" height=\"{$height}\" rx=\"{$radius}\"/>";
    }

    private function pieceColor(BlockColor $color): string
    {
        return match ($color) {
            BlockColor::Red => '#f0402f',
            BlockColor::Orange => '#ff8a1f',
            BlockColor::Yellow => '#ffcb1f',
            BlockColor::Green => '#22a34a',
            BlockColor::Mint => '#5fe0b0',
            BlockColor::Sky => '#4cb8ff',
            BlockColor::Blue => '#2f62f0',
            BlockColor::Purple => '#8e4deb',
            BlockColor::Pink => '#ff7ab8',
            BlockColor::White => '#ffffff',
            BlockColor::Navy => '#22307a',
        };
    }

    /**
     * @return array{string, string, string, string} Background, slot, cell and text.
     */
    private function themeColors(PuzzleTheme $theme): array
    {
        return match ($theme) {
            PuzzleTheme::Meadow => ['#7bcb4f', '#56a52f', '#4b962a', '#12310a'],
            PuzzleTheme::Sea => ['#3dc6d8', '#1fa0b5', '#188ca0', '#05303a'],
            PuzzleTheme::Night => ['#4347c9', '#2f32a0', '#282a8a', '#ffffff'],
            PuzzleTheme::Sky => ['#8fd0ff', '#5fb0ea', '#4c9edb', '#0b2b4a'],
            PuzzleTheme::Sun => ['#ffcb2e', '#e3a80f', '#d19800', '#3a2700'],
            PuzzleTheme::Sunset => ['#ff9466', '#e86e3c', '#d85f2e', '#3f1405'],
        };
    }
}
