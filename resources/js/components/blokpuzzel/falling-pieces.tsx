import Piece from '@/components/blokpuzzel/piece';
import { cellKey, rotate, sizeOf } from '@/lib/blokpuzzel/shape';
import type { Piece as PieceData, Puzzle } from '@/lib/blokpuzzel/types';

/** The middle of a piece from the top middle of the figure, in cells, and how far it is turned. */
type Spot = [x: number, y: number, turn: number];

const FEW: Spot[] = [
    [-1.3, -7.52, -13],
    [3.25, -8.3, 14],
    [-0.34, -1.8, -4],
    [1.16, -4.93, 9],
    [6.84, -10.07, 24],
];

/** The lowest places first, for when only some pieces are left. */
const LOWEST: Spot[] = [FEW[2], [1.93, -5.52, 16], FEW[0], FEW[1]];

/** Three rows of three, smaller. The lowest one stays clear of the rocket. */
const MANY: Spot[] = [-1.9, -5, -8.4].flatMap((y, row) =>
    (row === 0 ? [-2.4, 0.7, 3.8] : [-2.4, 1.7, 5.8]).map((x, column): Spot => [
        x + (row % 2) * 0.6,
        y - column * 0.5,
        [-8, 11, -14, 9, -6, 15, 13, -10, 20][row * 3 + column],
    ]),
);

function spotsFor(count: number): Spot[] {
    if (count > FEW.length) {
        return MANY;
    }

    return count === FEW.length ? FEW : LOWEST;
}

/** The loose pieces of today on their way down to the figure. */
export default function FallingPieces({
    puzzle,
    pieces,
    className,
}: {
    puzzle: Puzzle;
    /** As they lie in the tray. */
    pieces: (PieceData & { turns: number })[];
    className?: string;
}) {
    const spots = spotsFor(pieces.length);
    /** A high figure leaves less room above it. */
    const squeeze = Math.min(1, (16.4 - puzzle.rows) / 11.4);
    const scale = pieces.length > FEW.length ? 0.72 : 1;

    return (
        <div className={className} aria-hidden="true">
            {pieces.map(({ home, color, turns, ...piece }, index) => {
                const cells = rotate(piece.cells, turns);
                const { rows, cols } = sizeOf(cells);
                const [x, y, turn] = spots[index];
                const fit = scale * Math.min(1, 4 / Math.max(rows, cols));
                const cellsWide = (count: number) =>
                    `calc(var(--cell-size) * ${count})`;

                return (
                    <div
                        key={cellKey(home) + color}
                        className="absolute -translate-1/2"
                        style={{
                            left: `calc(50% + ${cellsWide(x)})`,
                            top: cellsWide(y * squeeze),
                            width: cellsWide(cols * fit),
                            height: cellsWide(rows * fit),
                            rotate: `${turn}deg`,
                        }}
                    >
                        <Piece cells={cells} color={color} />
                    </div>
                );
            })}
        </div>
    );
}
