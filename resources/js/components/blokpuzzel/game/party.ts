import type { Snippet } from '@/components/blokpuzzel/confetti';
import type { Puzzle } from '@/lib/blokpuzzel/types';

/** x and y as part of the figure, size in pixels, and how far it is turned. */
const SNIPPETS: [number, number, number, number][] = [
    [0.29, 0.09, 20, 18],
    [0.42, -0.02, 14, -24],
    [0.55, 0.1, 16, 40],
    [0.69, 0.02, 20, -14],
    [0.07, -0.11, 16, 30],
    [0.28, -0.15, 14, 12],
    [0.58, -0.14, 18, 24],
    [0.86, -0.1, 14, -32],
    [-0.1, 0.1, 18, -20],
    [-0.08, 0.42, 14, 34],
    [-0.11, 0.7, 20, 12],
    [1.09, 0.14, 14, 22],
    [1.06, 0.46, 20, -26],
    [1.1, 0.74, 16, 38],
    [0.07, 0.89, 20, -16],
    [-0.06, 1.02, 14, 28],
    [0.92, 0.9, 16, 20],
    [1.05, 1.01, 20, -34],
    [0.3, 1.1, 16, 14],
    [0.66, 1.09, 14, -22],
];

/** Around a figure in the middle of its area, in pixels. */
export type Room = {
    aside: number;
    above: number;
    below: number;
    /** The left top of the area that something else is on. */
    corner: [number, number];
};

/** The free edge around the figure in which confetti of full size fits. */
const EDGE = 40;
/** The dark edge of the figure sticks out this far, in cells. */
const BED = 0.08;
/** From the middle of a snippet to its farthest corner, as part of its size. */
const REACH = 0.72;
const DIRECTIONS = 24;

/** The free edge around a finished figure: small on a small screen, and the confetti with it. */
export const partyEdge = (area: { width: number; height: number }): number =>
    Math.min(EDGE, Math.min(area.width, area.height) / 9);

/** Does a figure lie over the corner that is taken? */
const coversCorner = (
    { rows, cols, cells }: Puzzle,
    cell: number,
    area: { width: number; height: number },
    corner: [number, number],
    shift: number,
): boolean => {
    const left = (area.width - cols * cell) / 2 - BED * cell;
    const top = (area.height - rows * cell) / 2 + shift - BED * cell;

    return cells.some(
        ([row, column]) =>
            left + column * cell < corner[0] && top + row * cell < corner[1],
    );
};

/**
 * How far a figure moves down from the middle of its area to stay clear of the corner that is taken.
 * Nothing when it is too big for that.
 */
export function shiftBelow(
    corner: [number, number],
    puzzle: Puzzle,
    cell: number,
    area: { width: number; height: number },
    edge: number,
): number | null {
    const farthest = Math.max(0, (area.height - puzzle.rows * cell) / 2 - edge);

    for (let shift = 0; shift <= farthest; shift++) {
        if (!coversCorner(puzzle, cell, area, corner, shift)) {
            return shift;
        }
    }

    return null;
}

/**
 * Confetti around a finished figure of any shape. Every snippet has its own place, and moves to the
 * closest free one when the figure is there, another snippet is, or the room ends.
 */
export function snippetsFor(
    { rows, cols, cells, pieces }: Puzzle,
    cell: number,
    { aside, above, below, corner }: Room,
): Snippet[] {
    const width = cols * cell;
    const height = rows * cell;
    const scale = Math.min(1, Math.min(aside, above, below) / EDGE);
    const placed: { x: number; y: number; reach: number }[] = [];

    const isFree = (x: number, y: number, reach: number) =>
        x >= reach - aside &&
        x <= width + aside - reach &&
        y >= reach - above &&
        y <= height + below - reach &&
        (x >= corner[0] - aside + reach || y >= corner[1] - above + reach) &&
        cells.every(
            ([row, column]) =>
                Math.hypot(
                    Math.max(column * cell - x, 0, x - (column + 1) * cell),
                    Math.max(row * cell - y, 0, y - (row + 1) * cell),
                ) >=
                reach + BED * cell,
        ) &&
        placed.every(
            (other) =>
                Math.hypot(other.x - x, other.y - y) >= other.reach + reach,
        );

    return SNIPPETS.flatMap(([left, top, full, turn], index) => {
        const size = Math.round(full * scale);
        const reach = size * REACH;
        const farthest = Math.max(width, height);

        for (let away = 0; away < farthest; away += 3) {
            for (let step = 0; step < (away ? DIRECTIONS : 1); step++) {
                const angle = (step / DIRECTIONS) * 2 * Math.PI;
                const x = left * width + away * Math.cos(angle);
                const y = top * height + away * Math.sin(angle);

                if (isFree(x, y, reach)) {
                    placed.push({ x, y, reach });

                    return [
                        {
                            x,
                            y,
                            size,
                            turn,
                            color: pieces[index % pieces.length].color,
                            from: [width / 2 - x, height / 2 - y] as [
                                number,
                                number,
                            ],
                        },
                    ];
                }
            }
        }

        return [];
    });
}
