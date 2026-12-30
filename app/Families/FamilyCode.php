<?php

namespace App\Families;

use App\Models\Family;
use RuntimeException;

/**
 * A family code is three different short words, easy to say over the phone: VOS PET ZON.
 */
class FamilyCode
{
    private const WORDS = [
        'AAP', 'AAR', 'ALS', 'APP', 'ARM', 'BAD', 'BAK', 'BAL', 'BAR', 'BED', 'BEK', 'BEL', 'BES', 'BIG', 'BIJ', 'BIL',
        'BOB', 'BOK', 'BOL', 'BON', 'BOS', 'BOT', 'BUS', 'DAG', 'DAK', 'DAM', 'DAS', 'DEK', 'DOK', 'DOP', 'DUO',
        'EEN', 'EIK', 'ELF', 'FEE', 'FIT', 'GAS', 'GAT', 'GEL', 'GOM', 'GUM', 'HAK', 'HAL', 'HAM', 'HAP', 'HEG', 'HEK',
        'HOK', 'HOP', 'HUT', 'IJS', 'JAM', 'JAS', 'JUF', 'KAM', 'KAN', 'KAP', 'KAR', 'KAS', 'KAT', 'KIP', 'KIN', 'KOE',
        'KOK', 'KOM', 'KOP', 'LAM', 'LAP', 'LAT', 'LEK', 'LES', 'LIP', 'LOK', 'MAP', 'MAT', 'MES', 'MOL', 'MOP', 'MOS',
        'MUG', 'MUS', 'NET', 'NEK', 'OOG', 'OOR', 'OOM', 'OMA', 'OPA', 'PAD', 'PAK', 'PAN', 'PAS', 'PEN',
        'PET', 'PIL', 'PIN', 'PIT', 'POP', 'POT', 'PUT', 'RAT', 'REM', 'REK', 'RIB', 'RIJ', 'ROK', 'ROL', 'ROS', 'RUG',
        'SAP', 'SOK', 'SOM', 'SOP', 'TAK', 'TAS', 'TEN', 'TIL', 'TIP', 'TOL', 'TON', 'TOP', 'TOR', 'UIL', 'VAK',
        'VAN', 'VAT', 'VER', 'VIS', 'VOS', 'WAS', 'WEB', 'WEG', 'WIG', 'WIP', 'WOL', 'ZAK', 'ZEE', 'ZES', 'ZON', 'ZUS',
    ];

    public static function unused(): string
    {
        for ($attempt = 0; $attempt < 50; $attempt++) {
            $code = '';
            $words = self::WORDS;

            for ($word = 0; $word < 3; $word++) {
                $code .= array_splice($words, random_int(0, count($words) - 1), 1)[0];
            }

            if (Family::query()->where('code', $code)->doesntExist()) {
                return $code;
            }
        }

        throw new RuntimeException('No unused family code found.');
    }
}
