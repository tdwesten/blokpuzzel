<?php

namespace App\Enums;

enum BlockColor: string
{
    case Red = 'red';
    case Orange = 'orange';
    case Yellow = 'yellow';
    case Green = 'green';
    case Mint = 'mint';
    case Sky = 'sky';
    case Blue = 'blue';
    case Purple = 'purple';
    case Pink = 'pink';
    case White = 'white';
    case Navy = 'navy';

    /**
     * The colors a player can have. Navy is only for puzzle pieces: a face does not show on it.
     *
     * @return list<self>
     */
    public static function forPlayers(): array
    {
        return [
            self::Pink, self::Yellow, self::White, self::Orange, self::Green,
            self::Sky, self::Red, self::Mint, self::Purple, self::Blue,
        ];
    }
}
