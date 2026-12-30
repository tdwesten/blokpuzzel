import { useState } from 'react';
import {
    buildPuzzle,
    faceFor,
    FREE_PUZZLE,
    FREE_SHAPES,
    PUZZLES,
} from '@/lib/blokpuzzel/levels';
import { useProgress } from '@/lib/blokpuzzel/progress';
import type { Placement, Progress } from '@/lib/blokpuzzel/progress';
import { cellKey, moveTo, rotate } from '@/lib/blokpuzzel/shape';
import type {
    BlockColor,
    Cell,
    DailyPuzzle,
    Player,
    Puzzle,
} from '@/lib/blokpuzzel/types';

export const DAILY = 'dag';
export const FREE = 'vrij';

export type GamePiece = {
    key: string;
    /** As it is turned now. */
    cells: Cell[];
    color: BlockColor;
    /** Its place on the board, or null in the tray. */
    at: Cell | null;
};

const shapeKey = (shape: number) => `vorm-${shape}`;
const blockKey = (id: number) => `blok-${id}`;

const solved = (puzzle: Puzzle): Placement[] =>
    puzzle.pieces.map(({ home }) => ({ turns: 0, at: home }));

const unsolved = (puzzle: Puzzle): Placement[] =>
    puzzle.pieces.map((_, index) => ({
        turns: puzzle.rotations[index],
        at: null,
    }));

/** The placements of a puzzle: as left behind, or else as finished or new. */
export function placementsOf(
    puzzle: Puzzle,
    progress: Progress,
    finished: string[],
): Placement[] {
    const stored = progress.boards[puzzle.id];

    if (stored?.length === puzzle.pieces.length) {
        return stored;
    }

    return finished.includes(puzzle.id) ? solved(puzzle) : unsolved(puzzle);
}

export function piecesOf(puzzle: Puzzle, placements: Placement[]): GamePiece[] {
    return puzzle.pieces.map(({ cells, color }, index) => ({
        key: `${puzzle.id}-${index}`,
        cells: rotate(cells, placements[index].turns),
        color,
        at: placements[index].at,
    }));
}

function freePieces({ turns, blocks, color }: Progress['free']): GamePiece[] {
    return [
        ...FREE_SHAPES.map((shape, index) => ({
            key: shapeKey(index),
            cells: rotate(shape.cells, turns[index]),
            color: color ?? shape.color,
            at: null,
        })),
        ...blocks.map((block) => ({
            key: blockKey(block.id),
            cells: rotate(FREE_SHAPES[block.shape].cells, block.turns),
            color: block.color,
            at: block.at,
        })),
    ];
}

export const cellsOnBoard = ({ cells, at }: GamePiece): Cell[] =>
    at ? moveTo(cells, at) : [];

/** The first fixed puzzle after this one that is not finished. */
export function nextPuzzle(level: string, finished: string[]): Puzzle | null {
    const start = PUZZLES.findIndex(({ id }) => id === level) + 1;

    return (
        [...PUZZLES.slice(start), ...PUZZLES.slice(0, start)].find(
            ({ id }) => !finished.includes(id),
        ) ?? null
    );
}

/** The state of the game and everything you can do in it. */
export function useGame(dailyPuzzle: DailyPuzzle, player: Player | null) {
    const { progress, finished, update } = useProgress(player, dailyPuzzle.id);
    /** The puzzle that was finished just now, for the party. */
    const [fresh, setFresh] = useState<string | null>(null);

    const daily = buildPuzzle(dailyPuzzle);
    const isFree = progress.level === FREE;
    const fixed = PUZZLES.find(({ id }) => id === progress.level);
    const puzzle = isFree ? FREE_PUZZLE : (fixed ?? daily);
    const placements = isFree ? [] : placementsOf(puzzle, progress, finished);
    const pieces = isFree
        ? freePieces(progress.free)
        : piecesOf(puzzle, placements);
    const isWon = !isFree && placements.every(({ at }) => at !== null);
    const { free } = progress;

    const save = (next: Placement[]) => {
        const isDone = next.every(({ at }) => at !== null);

        setFresh(isDone ? puzzle.id : null);
        update((old) => ({
            ...old,
            boards: { ...old.boards, [puzzle.id]: next },
            finished:
                isDone && !old.finished.includes(puzzle.id)
                    ? [...old.finished, puzzle.id]
                    : old.finished,
            again: isDone
                ? old.again.filter((id) => id !== puzzle.id)
                : old.again,
        }));
    };

    const change = (index: number, to: Partial<Placement>) =>
        save(
            placements.map((placement, other) =>
                other === index ? { ...placement, ...to } : placement,
            ),
        );

    const saveFree = (to: Partial<Progress['free']>) =>
        update((old) => ({ ...old, free: { ...old.free, ...to } }));

    const open = (level: string) => {
        setFresh(null);
        update((old) => ({ ...old, level }));
    };

    /** Returns the key of the block that lies there now, or null if it is gone. */
    const putFree = (
        key: string,
        spot: Cell | null,
        staysOnBoard: boolean,
    ): string | null => {
        const shape = FREE_SHAPES.findIndex(
            (_, index) => shapeKey(index) === key,
        );

        if (shape >= 0) {
            if (!spot) {
                return key;
            }

            const id = Math.max(0, ...free.blocks.map((block) => block.id)) + 1;

            saveFree({
                blocks: [
                    ...free.blocks,
                    {
                        id,
                        shape,
                        color: free.color ?? FREE_SHAPES[shape].color,
                        turns: free.turns[shape],
                        at: spot,
                    },
                ],
                cleared: null,
            });

            return blockKey(id);
        }

        if (!spot && staysOnBoard) {
            return key;
        }

        saveFree({
            blocks: free.blocks.flatMap((block) => {
                if (blockKey(block.id) !== key) {
                    return [block];
                }

                return spot ? [{ ...block, at: spot }] : [];
            }),
        });

        return spot ? key : null;
    };

    return {
        level: isFree || fixed ? progress.level : DAILY,
        puzzle: isFree
            ? {
                  ...puzzle,
                  ...faceFor(pieces.flatMap(cellsOnBoard)),
              }
            : puzzle,
        daily,
        pieces,
        finished,
        /** Only what this device knows; the rest came from the server. */
        finishedHere: progress.finished,
        isFree,
        isWon,
        isFresh: isWon && fresh === puzzle.id,
        free,
        next: nextPuzzle(progress.level, finished),
        open,

        /** Puts a piece down; without a spot it goes back to the tray. */
        put: (key: string, spot: Cell | null, isOverBoard: boolean) => {
            if (isFree) {
                return putFree(key, spot, isOverBoard);
            }

            change(
                pieces.findIndex((piece) => piece.key === key),
                { at: spot },
            );

            return key;
        },

        /** In the tray a piece turns, from the board it goes back. Returns the piece to look at. */
        tap: (key: string): string => {
            const index = pieces.findIndex((piece) => piece.key === key);

            if (pieces[index].at) {
                if (isFree) {
                    const block = free.blocks.find(
                        ({ id }) => blockKey(id) === key,
                    );
                    putFree(key, null, false);

                    return shapeKey(block?.shape ?? 0);
                }

                change(index, { at: null });
            } else if (isFree) {
                saveFree({
                    turns: free.turns.map((turns, shape) =>
                        shape === index ? (turns + 1) % 4 : turns,
                    ),
                });
            } else {
                change(index, { turns: (placements[index].turns + 1) % 4 });
            }

            return key;
        },

        /** Puts one piece in its right place. Returns that piece. */
        hint: (): string | null => {
            const isRight = ({ turns, at }: Placement, index: number) =>
                turns === 0 &&
                at !== null &&
                cellKey(at) === cellKey(puzzle.pieces[index].home);
            const loose = placements.findIndex(({ at }) => at === null);
            const index =
                loose >= 0
                    ? loose
                    : placements.findIndex(
                          (placement, other) => !isRight(placement, other),
                      );

            if (index < 0) {
                return null;
            }

            const { cells, home } = puzzle.pieces[index];
            const wanted = new Set(moveTo(cells, home).map(cellKey));

            save(
                placements.map((placement, other) => {
                    if (other === index) {
                        return { turns: 0, at: home };
                    }

                    return cellsOnBoard(pieces[other]).some((cell) =>
                        wanted.has(cellKey(cell)),
                    )
                        ? { ...placement, at: null }
                        : placement;
                }),
            );

            return pieces[index].key;
        },

        /** Everything back in the tray. Free building can be brought back once. */
        reset: () => {
            if (!isFree) {
                save(unsolved(puzzle));
            } else if (free.cleared) {
                saveFree({ blocks: free.cleared, cleared: null });
            } else if (free.blocks.length > 0) {
                saveFree({ blocks: [], cleared: free.blocks });
            }
        },

        paint: (color: BlockColor) => {
            saveFree({ color: free.color === color ? null : color });
        },

        toggleEyes: () => {
            saveFree({ eyes: !free.eyes });
        },

        /** On to the next figure, then today's, and after that all figures once more. */
        playOn: () => {
            const next = nextPuzzle(progress.level, finished);

            if (next) {
                open(next.id);
            } else if (!finished.includes(daily.id)) {
                open(DAILY);
            } else {
                const ids = PUZZLES.map(({ id }) => id);

                setFresh(null);
                update((old) => ({
                    ...old,
                    level: ids[0],
                    again: ids,
                    boards: Object.fromEntries(
                        Object.entries(old.boards).filter(
                            ([id]) => !ids.includes(id),
                        ),
                    ),
                }));
            }
        },
    };
}

export type Game = ReturnType<typeof useGame>;
