<?php

namespace App\Enums;

/**
 * The background a puzzle is played on. The matching colors live in resources/css/app.css (data-theme).
 */
enum PuzzleTheme: string
{
    case Meadow = 'meadow';
    case Sea = 'sea';
    case Night = 'night';
    case Sky = 'sky';
    case Sun = 'sun';
    case Sunset = 'sunset';

    /**
     * The piece colors that are hard to see on this background.
     *
     * @return list<BlockColor>
     */
    public function hiddenColors(): array
    {
        return match ($this) {
            self::Meadow => [BlockColor::Green, BlockColor::Mint],
            self::Sea, self::Sky => [BlockColor::Sky, BlockColor::Mint],
            self::Night => [BlockColor::Navy, BlockColor::Blue, BlockColor::Purple],
            self::Sun => [BlockColor::Yellow, BlockColor::Orange],
            self::Sunset => [BlockColor::Orange, BlockColor::Pink],
        };
    }

    /**
     * The piece colors a daily puzzle may use on this background. Navy is out everywhere: the mouth does not show on it.
     *
     * @return list<BlockColor>
     */
    public function pieceColors(): array
    {
        return array_values(array_filter(
            BlockColor::cases(),
            fn (BlockColor $color) => $color !== BlockColor::Navy && ! in_array($color, $this->hiddenColors(), true),
        ));
    }
}
