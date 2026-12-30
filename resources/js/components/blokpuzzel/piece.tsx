import { blockStyle } from '@/lib/blokpuzzel/palette';
import { cellKey, outline, sizeOf } from '@/lib/blokpuzzel/shape';
import type { Inset } from '@/lib/blokpuzzel/shape';
import type { BlockColor, Cell } from '@/lib/blokpuzzel/types';
import { cn } from '@/lib/utils';

const PIECE: Inset = { left: 21, right: 21, top: 19, bottom: 29 };
/** A piece together with its lip. */
const WHOLE: Inset = { ...PIECE, bottom: 21 };

type RingProps = {
    cells: Cell[];
    /** Width of the white line and of the gap inside it. */
    width?: [number, number];
    /** The color of the gap: what is behind the piece. */
    gap?: string;
};

/** The white line around a piece you reach with the keyboard. Shows by itself on focus. */
function PieceRing({
    cells,
    width = [55, 46],
    gap = 'fill-board stroke-board',
}: RingProps) {
    const path = outline(cells, WHOLE);

    return (
        <g className="hidden in-focused:block" strokeLinejoin="round">
            <path
                d={path}
                className="fill-board-ink stroke-board-ink"
                strokeWidth={width[0]}
            />
            <path d={path} className={gap} strokeWidth={width[1]} />
        </g>
    );
}

type ShapeProps = {
    cells: Cell[];
    color: BlockColor;
    /** The cells with a stud; all of them unless there is a face or name. */
    studs?: Cell[];
    /** The cells where the piece does not fit. */
    crosses?: Cell[];
    ring?: Omit<RingProps, 'cells'> | false;
};

/** One piece with its lower edge and studs, to draw inside an svg. */
export function PieceShape({
    cells,
    color,
    studs = cells,
    crosses = [],
    ring = false,
}: ShapeProps) {
    const path = outline(cells, PIECE);
    const crossed = new Set(crosses.map(cellKey));

    return (
        <g style={blockStyle(color)}>
            {ring && <PieceRing cells={cells} {...ring} />}
            <g strokeWidth="36" strokeLinejoin="round">
                <path
                    d={path}
                    className="translate-y-[calc(var(--lip-size,8)*1px)] fill-lip stroke-lip"
                />
                <path d={path} className="fill-block stroke-block" />
            </g>
            {studs.map(([row, column]) =>
                crossed.has(cellKey([row, column])) ? null : (
                    <rect
                        key={cellKey([row, column])}
                        x={column * 100 + 32}
                        y={row * 100 + 27}
                        width="36"
                        height="36"
                        rx="11"
                        className="fill-stud"
                    />
                ),
            )}
            {crosses.map(([row, column]) => (
                <path
                    key={cellKey([row, column])}
                    d={`M${column * 100 + 36} ${row * 100 + 31}l28 28m0-28l-28 28`}
                    className="fill-none stroke-dark"
                    strokeWidth="12"
                    strokeLinecap="round"
                />
            ))}
        </g>
    );
}

/** A loose piece in its own svg. */
export default function Piece({
    className,
    ...shape
}: ShapeProps & { className?: string }) {
    const { rows, cols } = sizeOf(shape.cells);

    return (
        <svg
            viewBox={`0 0 ${cols * 100} ${rows * 100}`}
            className={cn('block size-full overflow-visible', className)}
            aria-hidden="true"
        >
            <PieceShape {...shape} />
        </svg>
    );
}

/** The open place a piece left behind in the tray. */
export function PieceSlot({ cells }: { cells: Cell[] }) {
    const { rows, cols } = sizeOf(cells);

    return (
        <svg
            viewBox={`0 0 ${cols * 100} ${rows * 100}`}
            className="block size-full overflow-visible"
            aria-hidden="true"
        >
            <path
                d={outline(cells, { left: 21, right: 21, top: 23, bottom: 25 })}
                className="fill-slot stroke-slot"
                strokeWidth="36"
                strokeLinejoin="round"
            />
        </svg>
    );
}
