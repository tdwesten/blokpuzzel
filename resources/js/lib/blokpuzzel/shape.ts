import type { Cell } from '@/lib/blokpuzzel/types';

/** A cell is 100 by 100 in every drawing. */
export const CELL = 100;

export type Inset = {
    left: number;
    right: number;
    top: number;
    bottom: number;
};

type Side = 'top' | 'right' | 'bottom' | 'left';
type Edge = { from: Cell; to: Cell; side: Side };

const NEXT_SIDE: Record<Side, Side> = {
    top: 'right',
    right: 'bottom',
    bottom: 'left',
    left: 'top',
};

export const cellKey = ([row, column]: Cell): string => `${row},${column}`;

export const inset = (all: number): Inset => ({
    left: all,
    right: all,
    top: all,
    bottom: all,
});

export function sizeOf(cells: Cell[]): { rows: number; cols: number } {
    return {
        rows: Math.max(...cells.map(([row]) => row)) + 1,
        cols: Math.max(...cells.map(([, column]) => column)) + 1,
    };
}

/** Quarter turns to the right. */
export function rotate(cells: Cell[], turns: number): Cell[] {
    let turned = cells;

    for (let turn = 0; turn < turns % 4; turn++) {
        const { rows } = sizeOf(turned);
        turned = turned.map(([row, column]): Cell => [column, rows - 1 - row]);
    }

    return turned;
}

export function moveTo(cells: Cell[], [down, right]: Cell): Cell[] {
    return cells.map(([row, column]): Cell => [row + down, column + right]);
}

/** The sides of the cells that have no neighbour, clockwise around the shape. */
function edgesOf(cells: Cell[]): Edge[] {
    const filled = new Set(cells.map(cellKey));

    return cells.flatMap(([row, column]) => {
        const edges: [Cell, Edge][] = [
            [
                [row - 1, column],
                { side: 'top', from: [row, column], to: [row, column + 1] },
            ],
            [
                [row, column + 1],
                {
                    side: 'right',
                    from: [row, column + 1],
                    to: [row + 1, column + 1],
                },
            ],
            [
                [row + 1, column],
                {
                    side: 'bottom',
                    from: [row + 1, column + 1],
                    to: [row + 1, column],
                },
            ],
            [
                [row, column - 1],
                { side: 'left', from: [row + 1, column], to: [row, column] },
            ],
        ];

        return edges
            .filter(([neighbour]) => !filled.has(cellKey(neighbour)))
            .map(([, edge]) => edge);
    });
}

/** Where the line along an edge runs: a y for top and bottom, an x for left and right. */
function lineOf({ side, from }: Edge, by: Inset): number {
    switch (side) {
        case 'top':
            return from[0] * CELL + by.top;
        case 'bottom':
            return from[0] * CELL - by.bottom;
        case 'left':
            return from[1] * CELL + by.left;
        case 'right':
            return from[1] * CELL - by.right;
    }
}

/**
 * One SVG path around cells that belong together, moved inwards per side. Give it a stroke
 * with round joins and the shape gets round corners outside and sharp ones inside.
 */
export function outline(cells: Cell[], by: Inset): string {
    const open = new Set(edgesOf(cells));
    let path = '';

    for (const start of open) {
        const loop: Edge[] = [];
        let edge: Edge | undefined = start;

        while (edge) {
            const current: Edge = edge;
            open.delete(current);

            if (loop.at(-1)?.side !== current.side) {
                loop.push(current);
            }

            const next = [...open].filter(
                ({ from }) => cellKey(from) === cellKey(current.to),
            );
            // Cells that only touch at a corner stay apart.
            edge =
                next.find(({ side }) => side === NEXT_SIDE[current.side]) ??
                next[0];
        }

        if (loop.length > 1 && loop[0].side === loop.at(-1)?.side) {
            loop.pop();
        }

        const corners = loop.map((side, index) => {
            const before = loop.at(index - 1) ?? side;
            const [vertical, horizontal] =
                side.side === 'top' || side.side === 'bottom'
                    ? [before, side]
                    : [side, before];

            return [lineOf(vertical, by), lineOf(horizontal, by)];
        });

        path += `M${corners.map((corner) => corner.join(' ')).join('L')}Z`;
    }

    return path;
}
