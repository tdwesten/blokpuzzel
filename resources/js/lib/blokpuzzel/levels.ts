import { t } from '@/lib/blokpuzzel/language';
import { cellKey } from '@/lib/blokpuzzel/shape';
import type {
    BlockColor,
    Cell,
    Figure,
    FigureName,
    Puzzle,
} from '@/lib/blokpuzzel/types';

/** Without a name, because that depends on the language. */
type Drawn = Omit<Figure, keyof FigureName>;
type Shape = Omit<Puzzle, keyof FigureName>;

/** The fixed puzzles, see Player::FIGURES. */
const FIGURES: Drawn[] = [
    {
        id: 'huis',
        theme: 'meadow',
        map: ['..A..', '.AAA.', 'BBBBB', '.CCD.', '.CCD.'],
        colors: ['red', 'yellow', 'blue', 'pink'],
        rotations: [0, 0, 0, 0],
        eyes: [
            [2, 3.8],
            [3, 3.8],
        ],
        mouth: [2.5, 4.3],
    },
    {
        id: 'vis',
        theme: 'sea',
        map: ['..AAA...', '.AABBC.D', 'AABBCCDD', '.EEEEC.D', '..EEE...'],
        colors: ['orange', 'yellow', 'red', 'pink', 'purple'],
        rotations: [0, 0, 0, 0, 0],
        eyes: [[2, 1.8]],
        mouth: null,
    },
    {
        id: 'raket',
        theme: 'night',
        map: [
            '..A..',
            '.AAA.',
            '.BCC.',
            '.BCC.',
            '.BDD.',
            'EBDDF',
            'EEGFF',
            'E.G.F',
        ],
        colors: ['red', 'white', 'yellow', 'sky', 'orange', 'pink', 'mint'],
        rotations: [1, 1, 0, 0, 2, 2, 1],
        eyes: [
            [1.95, 2.8],
            [3.05, 2.8],
        ],
        mouth: [2.5, 3.4],
    },
    {
        id: 'boot',
        theme: 'sky',
        map: [
            '...A...',
            '..AAB..',
            '.CCABB.',
            'CCCDBBB',
            '...D...',
            'EEEDFFF',
            '.EEGGF.',
        ],
        colors: ['red', 'white', 'yellow', 'navy', 'orange', 'purple', 'green'],
        rotations: [2, 1, 3, 1, 0, 2, 1],
        eyes: [
            [2.8, 5.6],
            [4.2, 5.6],
        ],
        mouth: [3.5, 6.2],
    },
    {
        id: 'robot',
        theme: 'sun',
        map: [
            '.AAABB.',
            '.A.A.B.',
            '.CCCBB.',
            'EDDDDDF',
            'EEGGGFF',
            'E.GGG.F',
            '..H.I..',
            '.HH.II.',
        ],
        colors: [
            'blue',
            'sky',
            'red',
            'purple',
            'pink',
            'green',
            'navy',
            'white',
            'mint',
        ],
        rotations: [2, 1, 1, 0, 3, 2, 1, 2, 3],
        eyes: [
            [2.5, 1.5],
            [4.5, 1.5],
        ],
        mouth: [3.5, 2.3],
    },
    {
        id: 'dino',
        theme: 'sunset',
        map: [
            '....AAAA',
            '....A.AB',
            '....CCBB',
            'D..CCC..',
            'DDEEFFF.',
            '.DEEFF..',
            '..HHGG..',
            '..H..G..',
        ],
        colors: [
            'green',
            'mint',
            'blue',
            'yellow',
            'purple',
            'sky',
            'navy',
            'white',
        ],
        rotations: [3, 1, 2, 1, 0, 1, 2, 3],
        eyes: [[5.5, 1.5]],
        mouth: null,
    },
];

function cut<T extends Drawn>({
    map,
    colors,
    ...figure
}: T): Omit<T, 'map' | 'colors'> &
    Pick<Puzzle, 'rows' | 'cols' | 'cells' | 'pieces'> {
    const cells: Cell[] = [];
    const byLetter = new Map<string, Cell[]>();

    map.forEach((line, row) =>
        Array.from(line).forEach((letter, column) => {
            if (letter !== '.') {
                cells.push([row, column]);
                byLetter.set(letter, [
                    ...(byLetter.get(letter) ?? []),
                    [row, column],
                ]);
            }
        }),
    );

    const pieces = [...byLetter.keys()].sort().map((letter, index) => {
        const own = byLetter.get(letter) ?? [];
        const top = Math.min(...own.map(([row]) => row));
        const left = Math.min(...own.map(([, column]) => column));

        return {
            cells: own.map(([row, column]): Cell => [row - top, column - left]),
            home: [top, left] as Cell,
            color: colors[index],
        };
    });

    return { ...figure, rows: map.length, cols: map[0].length, cells, pieces };
}

export const buildPuzzle = (figure: Figure): Puzzle => cut(figure);

/** The texts are not there yet when this file is read, so the names wait until they are asked for. */
const named = (shape: Shape, nameOf: () => FigureName): Puzzle => ({
    ...shape,
    get name() {
        return nameOf().name;
    },
    get fullName() {
        return nameOf().fullName;
    },
});

const freeName = (): FigureName => ({
    name: t.play.free,
    fullName: t.play.freeBuilding,
});

export const PUZZLES: Puzzle[] = FIGURES.map((figure) =>
    named(cut(figure), () => t.figures[figure.id]),
);

/** The shapes of free building, as many of each as you like. */
export const FREE_SHAPES: { color: BlockColor; cells: Cell[] }[] = [
    { color: 'yellow', cells: [[0, 0]] },
    {
        color: 'red',
        cells: [
            [0, 0],
            [0, 1],
        ],
    },
    {
        color: 'sky',
        cells: [
            [0, 0],
            [1, 0],
            [1, 1],
        ],
    },
    {
        color: 'orange',
        cells: [
            [0, 0],
            [0, 1],
            [0, 2],
        ],
    },
    {
        color: 'blue',
        cells: [
            [0, 0],
            [0, 1],
            [1, 0],
            [1, 1],
        ],
    },
    {
        color: 'purple',
        cells: [
            [0, 0],
            [1, 0],
            [1, 1],
            [1, 2],
        ],
    },
    {
        color: 'green',
        cells: [
            [0, 1],
            [1, 0],
            [1, 1],
            [1, 2],
        ],
    },
    {
        color: 'pink',
        cells: [
            [0, 1],
            [0, 2],
            [1, 0],
            [1, 1],
        ],
    },
];

const FREE_SIZE = 8;

/** An empty field to build whatever you like. */
export const FREE_PUZZLE: Puzzle = named(
    {
        id: 'vrij',
        theme: 'free',
        rotations: [],
        eyes: [],
        mouth: null,
        rows: FREE_SIZE,
        cols: FREE_SIZE,
        pieces: [],
        cells: Array.from(
            { length: FREE_SIZE * FREE_SIZE },
            (_, index): Cell => [
                Math.floor(index / FREE_SIZE),
                index % FREE_SIZE,
            ],
        ),
    },
    freeName,
);

/** The picture of free building in the menu. */
export const FREE_ICON: Puzzle = named(
    cut({
        id: 'icoon',
        theme: 'free',
        map: ['AAB', 'CBB', 'CCD'],
        colors: ['red', 'yellow', 'blue', 'green'],
        rotations: [],
        eyes: [],
        mouth: null,
    }),
    freeName,
);

/** A face for anything built freely: eyes on the first wide row, a mouth below. */
export function faceFor(cells: Cell[]): Pick<Puzzle, 'eyes' | 'mouth'> {
    const filled = new Set(cells.map(cellKey));
    const has = (row: number, column: number) =>
        filled.has(cellKey([row, column]));
    const runs: { row: number; column: number; length: number }[] = [];

    for (let row = 0; row < FREE_SIZE; row++) {
        for (let column = 0; column < FREE_SIZE; column++) {
            let length = 0;

            while (has(row, column + length)) {
                length++;
            }

            if (length > 0) {
                runs.push({ row, column, length });
                column += length;
            }
        }
    }

    const run =
        runs.find(({ length }) => length >= 3) ??
        runs.find(({ length }) => length === 2) ??
        runs[0];

    if (!run) {
        return { eyes: [], mouth: null };
    }

    const { row, length } = run;
    const middle = run.column + length / 2;
    const y = row + 0.5;
    const apart = length === 2 ? 0.5 : Math.min(0.45 + length * 0.06, 0.8);
    const roomForMouth = [middle - 0.01, middle].every((x) =>
        has(row + 1, Math.floor(x)),
    );

    return {
        eyes:
            length === 1
                ? [[middle, y]]
                : [
                      [middle - apart, y],
                      [middle + apart, y],
                  ],
        mouth: roomForMouth ? [middle, row + 1.35] : null,
    };
}
