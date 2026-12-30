export type BlockColor =
    | 'red'
    | 'orange'
    | 'yellow'
    | 'green'
    | 'mint'
    | 'sky'
    | 'blue'
    | 'purple'
    | 'pink'
    | 'white'
    | 'navy';

export type Theme =
    | 'meadow'
    | 'sea'
    | 'night'
    | 'sky'
    | 'sun'
    | 'sunset'
    | 'free';

/** Row and column. */
export type Cell = [number, number];

/** x and y, in cells. */
export type Point = [number, number];

/** "Kat" and "de kat", in the language of the page. */
export type FigureName = { name: string; fullName: string };

/** A figure cut into pieces: every letter in the map is a piece, a dot is empty. */
export type Figure = FigureName & {
    id: string;
    theme: Theme;
    map: string[];
    colors: BlockColor[];
    rotations: number[];
    eyes: Point[];
    mouth: Point | null;
};

export type DailyPuzzle = Figure & { date: string };

export type Piece = { cells: Cell[]; home: Cell; color: BlockColor };

/** A figure that is ready to play or draw. */
export type Puzzle = Omit<Figure, 'map' | 'colors'> & {
    rows: number;
    cols: number;
    cells: Cell[];
    pieces: Piece[];
};

export type Card = { id: number; name: string; color: BlockColor };

export type Player = Card & { familyName: string; finished: string[] };
