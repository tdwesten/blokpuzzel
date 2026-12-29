import { useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent, RefObject } from 'react';
import { cellsOnBoard } from '@/components/blokpuzzel/game/use-game';
import type { GamePiece } from '@/components/blokpuzzel/game/use-game';
import { cellKey, moveTo, sizeOf } from '@/lib/blokpuzzel/shape';
import type { Cell, Puzzle } from '@/lib/blokpuzzel/types';

/** So many pixels before a tap becomes a drag. */
const DRAG_FROM = 7;
/** A finger would cover the piece, so it hangs higher. */
const LIFT = 56;
/** How far from a spot, in cells, a piece still falls into it. */
const SNAP = 0.95;

export type Drag = {
    piece: GamePiece;
    left: number;
    top: number;
    width: number;
    height: number;
    spot: Cell | null;
    /** The cells of the piece that hang above a full cell. */
    conflicts: Cell[];
};

export type Drop = Pick<Drag, 'left' | 'top' | 'width' | 'spot'> & {
    isOverBoard: boolean;
};

type Options = {
    puzzle: Puzzle;
    pieces: GamePiece[];
    /** The size of a cell on the board, in pixels. */
    size: number;
    field: RefObject<HTMLDivElement | null>;
    isLocked: boolean;
    onLift: () => void;
    onTap: (key: string) => void;
    onDrop: (key: string, drop: Drop) => void;
};

/** The free spot closest to where a piece hangs, and else what it bumps into. */
function findSpot(
    { cells }: GamePiece,
    row: number,
    column: number,
    open: Set<string>,
    full: Set<string>,
): Pick<Drag, 'spot' | 'conflicts'> {
    let spot: Cell | null = null;
    let closest = SNAP;

    for (let r = Math.floor(row) - 1; r <= Math.ceil(row) + 1; r++) {
        for (let c = Math.floor(column) - 1; c <= Math.ceil(column) + 1; c++) {
            const distance = Math.hypot(r - row, c - column);

            if (
                distance < closest &&
                moveTo(cells, [r, c]).every((cell) => open.has(cellKey(cell)))
            ) {
                spot = [r, c];
                closest = distance;
            }
        }
    }

    const near: Cell = [Math.round(row), Math.round(column)];

    return {
        spot,
        conflicts: spot
            ? []
            : cells.filter((cell) =>
                  full.has(cellKey(moveTo([cell], near)[0])),
              ),
    };
}

const summary = ({ spot, conflicts }: Pick<Drag, 'spot' | 'conflicts'>) =>
    `${spot?.join()}|${conflicts.map(cellKey).join()}`;

/** Dragging a piece with a mouse, finger or pen. A press without moving is a tap. */
export function useDrag({
    puzzle,
    pieces,
    size,
    field,
    isLocked,
    onLift,
    onTap,
    onDrop,
}: Options) {
    const [drag, setDrag] = useState<Drag | null>(null);
    const ghost = useRef<HTMLDivElement>(null);
    const active = useRef<AbortController | null>(null);

    useEffect(() => () => active.current?.abort(), []);

    const start = (
        event: ReactPointerEvent<HTMLButtonElement>,
        piece: GamePiece,
    ) => {
        if (active.current || event.button > 0 || isLocked) {
            return;
        }

        event.preventDefault();
        event.currentTarget.focus({ preventScroll: true });

        const { pointerId, clientX: startX, clientY: startY } = event;
        const rect = event.currentTarget.getBoundingClientRect();
        const { rows, cols } = sizeOf(piece.cells);
        const width = cols * size;
        const height = rows * size;
        const grabX = ((startX - rect.left) / rect.width) * width;
        const grabY =
            ((startY - rect.top) / rect.height) * height +
            (event.pointerType === 'mouse' ? 0 : LIFT);
        const full = new Set(
            pieces
                .filter(({ key }) => key !== piece.key)
                .flatMap(cellsOnBoard)
                .map(cellKey),
        );
        const open = new Set(
            puzzle.cells.map(cellKey).filter((key) => !full.has(key)),
        );
        let current: Drag | null = null;

        const move = (event: PointerEvent) => {
            if (event.pointerId !== pointerId || !field.current) {
                return;
            }

            if (
                !current &&
                Math.hypot(event.clientX - startX, event.clientY - startY) <
                    DRAG_FROM
            ) {
                return;
            }

            const left = event.clientX - grabX;
            const top = event.clientY - grabY;
            const board = field.current.getBoundingClientRect();
            const found = findSpot(
                piece,
                (top - board.top) / size,
                (left - board.left) / size,
                open,
                full,
            );
            const next = { piece, left, top, width, height, ...found };

            if (!current || summary(current) !== summary(next)) {
                setDrag(next);
            }

            if (ghost.current) {
                ghost.current.style.transform = `translate(${left}px, ${top}px)`;
            }

            if (!current) {
                onLift();
            }

            current = next;
        };

        const end = (event: PointerEvent) => {
            if (event.pointerId !== pointerId) {
                return;
            }

            active.current?.abort();
            active.current = null;
            setDrag(null);

            const isReleased = event.type === 'pointerup';

            if (!current) {
                if (isReleased) {
                    onTap(piece.key);
                }

                return;
            }

            const { left, top, spot } = current;
            const board = field.current?.getBoundingClientRect();
            const x = left + width / 2;
            const y = top + height / 2;

            onDrop(piece.key, {
                left,
                top,
                width,
                spot: isReleased ? spot : null,
                isOverBoard:
                    !isReleased ||
                    (board !== undefined &&
                        x > board.left &&
                        x < board.right &&
                        y > board.top &&
                        y < board.bottom),
            });
        };

        const controller = new AbortController();
        const { signal } = controller;

        active.current = controller;
        window.addEventListener('pointermove', move, { signal });
        window.addEventListener('pointerup', end, { signal });
        window.addEventListener('pointercancel', end, { signal });
    };

    return { drag, ghost, start };
}
