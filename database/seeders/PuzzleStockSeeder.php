<?php

namespace Database\Seeders;

use App\Enums\BlockColor;
use App\Enums\PuzzleTheme;
use App\Models\DailyPuzzle;
use App\Puzzles\FigureNames;
use App\Puzzles\InvalidPuzzleException;
use App\Puzzles\PuzzleDesign;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Date;

/**
 * Puzzles for the first two weeks, from tomorrow on. Days that already have a puzzle keep it.
 */
class PuzzleStockSeeder extends Seeder
{
    private const PUZZLES = [
        [
            'name' => 'Sneeuwpop',
            'full_name' => 'de sneeuwpop',
            'theme' => 'sky',
            'map' => [
                '..AAD..',
                '.AADDD.',
                '..AEE..',
                'CCEEBBB',
                '.CFFFG.',
                '.FFGGG.',
            ],
            'colors' => ['white', 'blue', 'pink', 'yellow', 'red', 'orange', 'purple'],
            'rotations' => [1, 0, 0, 3, 2, 3, 0],
            'eyes' => [[2.9, 2.5], [4.1, 2.5]],
            'mouth' => [3.5, 3.3],
        ],
        [
            'name' => 'Taart',
            'full_name' => 'de taart',
            'theme' => 'sunset',
            'map' => [
                '.A.C.B.',
                '.ACCBB.',
                '.AACBB.',
                'GFFFDDD',
                'GGEEEED',
            ],
            'colors' => ['yellow', 'mint', 'purple', 'red', 'green', 'blue', 'white'],
            'rotations' => [0, 3, 2, 3, 2, 0, 1],
            'eyes' => [[2.5, 2.4], [4.5, 2.4]],
            'mouth' => [3.5, 3.3],
        ],
        [
            'name' => 'Olifant',
            'full_name' => 'de olifant',
            'theme' => 'meadow',
            'map' => [
                '....CBB.',
                '.EECCCBB',
                'GEDDDDAA',
                'GGFFFD.A',
                'GG..FF.A',
            ],
            'colors' => ['pink', 'purple', 'white', 'red', 'yellow', 'blue', 'sky'],
            'rotations' => [3, 0, 1, 3, 1, 3, 3],
            'eyes' => [[5.9, 1.5]],
            'mouth' => null,
        ],
        [
            'name' => 'Muts',
            'full_name' => 'de muts',
            'theme' => 'night',
            'map' => [
                '...A...',
                '..AAB..',
                '.CAABB.',
                '.CCCBB.',
                'GFFFEDD',
                'GGEEEDD',
            ],
            'colors' => ['sky', 'white', 'mint', 'yellow', 'pink', 'orange', 'green'],
            'rotations' => [3, 1, 2, 0, 2, 1, 1],
            'eyes' => [[2.5, 3], [4.5, 3]],
            'mouth' => [3.5, 3.9],
        ],
        [
            'name' => 'Vlinder',
            'full_name' => 'de vlinder',
            'theme' => 'sun',
            'map' => [
                'GG...BC',
                'GGD.BBC',
                'DDDEEBC',
                '.DEEEB.',
                'AAA.FFF',
                'AA...FF',
            ],
            'colors' => ['sky', 'red', 'pink', 'purple', 'mint', 'green', 'white'],
            'rotations' => [2, 1, 0, 0, 2, 2, 1],
            'eyes' => [[2.9, 2.5], [4.1, 2.5]],
            'mouth' => [3.5, 3.3],
        ],
        [
            'name' => 'Trein',
            'full_name' => 'de trein',
            'theme' => 'sea',
            'map' => [
                'EED..A.',
                'E.D..A.',
                'EFDDCAB',
                'EFFCCBB',
                '.FF.CB.',
            ],
            'colors' => ['orange', 'red', 'blue', 'pink', 'white', 'yellow'],
            'rotations' => [0, 1, 1, 1, 0, 3],
            'eyes' => [[4.3, 2.7], [5.7, 2.7]],
            'mouth' => [5, 3.4],
        ],
        [
            'name' => 'Paddenstoel',
            'full_name' => 'de paddenstoel',
            'theme' => 'meadow',
            'map' => [
                '..GGD..',
                '.CGDDE.',
                'CCGDDEE',
                'CBBFFFE',
                '..BAA..',
                '..BAA..',
            ],
            'colors' => ['pink', 'yellow', 'blue', 'sky', 'red', 'white', 'purple'],
            'rotations' => [0, 1, 1, 0, 2, 0, 2],
            'eyes' => [[2.9, 4.4], [4.1, 4.4]],
            'mouth' => [3.5, 5.2],
        ],
        [
            'name' => 'Pinguïn',
            'full_name' => 'de pinguïn',
            'theme' => 'sky',
            'map' => [
                '..EEE..',
                '.CCDDD.',
                '.CFFDA.',
                'CCFBAAA',
                '.GFBBA.',
                '.GG.BB.',
            ],
            'colors' => ['green', 'blue', 'pink', 'purple', 'yellow', 'orange', 'white'],
            'rotations' => [2, 1, 1, 3, 2, 0, 2],
            'eyes' => [[2.7, 1.5], [4.3, 1.5]],
            'mouth' => [3.5, 2.4],
        ],
        [
            'name' => 'Konijn',
            'full_name' => 'het konijn',
            'theme' => 'sunset',
            'map' => [
                '.A..B.',
                '.A..B.',
                '.AFFB.',
                'CAFFEE',
                'CCCDEE',
                '.CDDE.',
            ],
            'colors' => ['sky', 'mint', 'yellow', 'white', 'purple', 'green'],
            'rotations' => [3, 3, 1, 1, 3, 3],
            'eyes' => [[2, 3.2], [4, 3.2]],
            'mouth' => [3, 4.1],
        ],
        [
            'name' => 'IJsje',
            'full_name' => 'het ijsje',
            'theme' => 'sea',
            'map' => [
                '..DA..',
                '.DDAA.',
                'EDDAAB',
                'EECCBB',
                '.EECC.',
                '..FF..',
                '..FF..',
            ],
            'colors' => ['green', 'red', 'purple', 'pink', 'orange', 'blue'],
            'rotations' => [1, 2, 3, 1, 1, 3],
            'eyes' => [[2.1, 2.4], [3.9, 2.4]],
            'mouth' => [3, 3.3],
        ],
        [
            'name' => 'Uil',
            'full_name' => 'de uil',
            'theme' => 'night',
            'map' => [
                'B....D',
                'BCCCDD',
                'BBBCDD',
                'GFFFFF',
                'GGAEEE',
                '.AAAE.',
                '.A..E.',
            ],
            'colors' => ['red', 'green', 'sky', 'mint', 'white', 'pink', 'yellow'],
            'rotations' => [2, 3, 2, 0, 1, 3, 1],
            'eyes' => [[1.8, 2], [4.2, 2]],
            'mouth' => [3, 3],
        ],
        [
            'name' => 'Schildpad',
            'full_name' => 'de schildpad',
            'theme' => 'sun',
            'map' => [
                '..CCC...',
                '.BBDCC.A',
                'GBEDFFAA',
                'GGEDDFA.',
                '.GE.FF..',
            ],
            'colors' => ['blue', 'pink', 'mint', 'green', 'red', 'white', 'sky'],
            'rotations' => [0, 0, 2, 1, 0, 1, 2],
            'eyes' => [[7.5, 1.5]],
            'mouth' => null,
        ],
        [
            'name' => 'Bloem',
            'full_name' => 'de bloem',
            'theme' => 'sky',
            'map' => [
                '.FF.CC.',
                'FFFGBCC',
                '.EEGBB.',
                'EEDGGBB',
                '.EDDDD.',
                '...A...',
                '...AA..',
                '...A...',
            ],
            'colors' => ['orange', 'purple', 'blue', 'green', 'yellow', 'white', 'pink'],
            'rotations' => [0, 1, 1, 0, 2, 0, 0],
            'eyes' => [[2.6, 2.3], [4.4, 2.3]],
            'mouth' => [3.5, 3.2],
        ],
        [
            'name' => 'Tractor',
            'full_name' => 'de tractor',
            'theme' => 'meadow',
            'map' => [
                '.BBB....',
                '.B.B..A.',
                '.FFAAAA.',
                'FFEECCC.',
                'FGEEDDCC',
                'GG...DD.',
            ],
            'colors' => ['sky', 'white', 'red', 'blue', 'purple', 'orange', 'yellow'],
            'rotations' => [1, 2, 1, 2, 1, 3, 1],
            'eyes' => [[4.6, 2.9], [6, 2.9]],
            'mouth' => [5.3, 3.7],
        ],
    ];

    public function run(): void
    {
        foreach (self::PUZZLES as $index => $puzzle) {
            $design = new PuzzleDesign(
                name: $puzzle['name'],
                fullName: $puzzle['full_name'],
                theme: PuzzleTheme::from($puzzle['theme']),
                map: $puzzle['map'],
                colors: array_map(BlockColor::from(...), $puzzle['colors']),
                rotations: $puzzle['rotations'],
                eyes: $puzzle['eyes'],
                mouth: $puzzle['mouth'],
                translations: FigureNames::for($puzzle['name']),
            );

            if ($design->problems() !== []) {
                throw new InvalidPuzzleException($design->problems());
            }

            DailyPuzzle::store(Date::tomorrow()->addDays($index), $design, DailyPuzzle::SOURCE_AGENT);
        }
    }
}
