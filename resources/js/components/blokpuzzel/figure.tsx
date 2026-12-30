import type { ReactNode } from 'react';
import { Eye } from '@/components/blokpuzzel/face';
import { PieceShape } from '@/components/blokpuzzel/piece';
import { cellKey, inset, moveTo, outline } from '@/lib/blokpuzzel/shape';
import type { BlockColor, Cell, Point, Puzzle } from '@/lib/blokpuzzel/types';
import { cn } from '@/lib/utils';

type DrawingProps = {
    puzzle: Pick<Puzzle, 'rows' | 'cols'>;
    className?: string;
    label?: string;
    children: ReactNode;
};

/** An svg of as many cells as the figure. It is decoration unless it gets a label. */
export function Drawing({ puzzle, className, label, children }: DrawingProps) {
    return (
        <svg
            viewBox={`0 0 ${puzzle.cols * 100} ${puzzle.rows * 100}`}
            className={cn('block overflow-visible', className)}
            role={label ? 'img' : undefined}
            aria-label={label}
            aria-hidden={label ? undefined : true}
        >
            {children}
        </svg>
    );
}

/** The empty field: an edge with a hollow for every cell. */
export function BoardShape({
    cells,
    hollows = cells,
}: {
    cells: Cell[];
    hollows?: Cell[];
}) {
    return (
        <>
            <path
                d={outline(cells, inset(17))}
                className="fill-slot stroke-slot"
                strokeWidth="48"
                strokeLinejoin="round"
            />
            {hollows.map(([row, column]) => (
                <rect
                    key={cellKey([row, column])}
                    x={column * 100 + 5}
                    y={row * 100 + 5}
                    width="90"
                    height="90"
                    rx="16"
                    className="fill-cell"
                />
            ))}
        </>
    );
}

/** The dark edge around a finished figure. */
export function BedShape({
    cells,
    className = 'fill-cell stroke-cell',
}: {
    cells: Cell[];
    className?: string;
}) {
    return (
        <path
            d={outline(cells, inset(12))}
            className={className}
            strokeWidth="48"
            strokeLinejoin="round"
        />
    );
}

/** The cells that light up where a piece fits. */
export function FitShape({
    cells,
    color,
}: {
    cells: Cell[];
    color: BlockColor;
}) {
    return (
        <path
            d={outline(cells, inset(21))}
            fill={`var(--color-block-${color})`}
            stroke={`var(--color-block-${color})`}
            strokeWidth="32"
            strokeLinejoin="round"
            opacity=".5"
        />
    );
}

/** The figure comes to life. */
export function FigureFace({
    eyes,
    mouth,
    look = [5, -5],
    isFollowing,
    eyeClassName,
}: Pick<Puzzle, 'eyes' | 'mouth'> & {
    look?: Point;
    /** The eyes look at the pointer. */
    isFollowing?: boolean;
    eyeClassName?: string;
}) {
    return (
        <>
            {eyes.map(([x, y]) => (
                <Eye
                    key={`${x} ${y}`}
                    x={x * 100}
                    y={y * 100}
                    radius={36}
                    line={7}
                    pupil={16}
                    look={look}
                    isFollowing={isFollowing}
                    className={eyeClassName}
                />
            ))}
            {mouth && (
                <path
                    d={`M${mouth[0] * 100 - 30} ${mouth[1] * 100}q30 30 60 0`}
                    className={cn(
                        'origin-center fill-none stroke-dark [transform-box:fill-box]',
                        eyeClassName,
                    )}
                    strokeWidth="10"
                    strokeLinecap="round"
                />
            )}
        </>
    );
}

type FigureProps = Omit<DrawingProps, 'puzzle' | 'children'> & {
    puzzle: Puzzle;
    look?: Point;
    isFollowing?: boolean;
    eyeClassName?: string;
};

/** A finished figure with its pieces and its face. */
export default function Figure({
    puzzle,
    look,
    isFollowing,
    eyeClassName,
    ...drawing
}: FigureProps) {
    return (
        <Drawing puzzle={puzzle} {...drawing}>
            <BedShape cells={puzzle.cells} />
            {puzzle.pieces.map(({ cells, home, color }) => (
                <PieceShape
                    key={cellKey(home) + color}
                    cells={moveTo(cells, home)}
                    color={color}
                />
            ))}
            <FigureFace
                eyes={puzzle.eyes}
                mouth={puzzle.mouth}
                look={look}
                isFollowing={isFollowing}
                eyeClassName={eyeClassName}
            />
        </Drawing>
    );
}

/** A small figure for the menu: without studs, and only a shadow until it is finished. */
export function MiniFigure({
    puzzle,
    isDone,
    className,
}: {
    puzzle: Puzzle;
    isDone: boolean;
    className?: string;
}) {
    return (
        <Drawing puzzle={puzzle} className={className}>
            {isDone ? (
                <>
                    <BedShape cells={puzzle.cells} />
                    {puzzle.pieces.map(({ cells, home, color }) => (
                        <path
                            key={cellKey(home) + color}
                            d={outline(moveTo(cells, home), inset(17))}
                            fill={`var(--color-block-${color})`}
                            stroke={`var(--color-block-${color})`}
                            strokeWidth="28"
                            strokeLinejoin="round"
                        />
                    ))}
                </>
            ) : (
                <path
                    d={outline(puzzle.cells, inset(14))}
                    className="fill-cell stroke-cell"
                    strokeWidth="28"
                    strokeLinejoin="round"
                />
            )}
        </Drawing>
    );
}
