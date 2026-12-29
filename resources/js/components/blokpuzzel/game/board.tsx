import type { ReactNode, Ref } from 'react';
import Confetti from '@/components/blokpuzzel/confetti';
import {
    BoardShape,
    Drawing,
    FigureFace,
    FitShape,
} from '@/components/blokpuzzel/figure';
import { snippetsFor } from '@/components/blokpuzzel/game/party';
import type { Room } from '@/components/blokpuzzel/game/party';
import { moveTo } from '@/lib/blokpuzzel/shape';
import type { BlockColor, Cell, Puzzle } from '@/lib/blokpuzzel/types';
import { cn } from '@/lib/utils';

type Props = {
    puzzle: Puzzle;
    /** The size of a cell, in pixels. */
    size: number;
    ref?: Ref<HTMLDivElement>;
    /** Where the piece in the air would fall. */
    fit?: { cells: Cell[]; at: Cell; color: BlockColor };
    hasFace?: boolean;
    /** The room for confetti. */
    party?: Room;
    /** It has just been finished: it hops and opens its eyes. */
    isFresh?: boolean;
    /** The pieces on the board. */
    children?: ReactNode;
};

export default function Board({
    puzzle,
    size,
    ref,
    fit,
    hasFace = false,
    party,
    isFresh = false,
    children,
}: Props) {
    return (
        <div
            ref={ref}
            className={cn(
                'relative flex-none',
                isFresh && 'motion-safe:animate-cheer',
            )}
            style={{ width: puzzle.cols * size, height: puzzle.rows * size }}
        >
            {party && (
                <Confetti
                    snippets={snippetsFor(puzzle, size, party)}
                    isFlying={isFresh}
                />
            )}
            <Drawing puzzle={puzzle} className="absolute inset-0 size-full">
                <BoardShape cells={puzzle.cells} />
                {fit && (
                    <FitShape
                        cells={moveTo(fit.cells, fit.at)}
                        color={fit.color}
                    />
                )}
            </Drawing>
            {children}
            {hasFace && (
                <Drawing
                    puzzle={puzzle}
                    className="pointer-events-none absolute inset-0 z-1 size-full"
                >
                    <FigureFace
                        eyes={puzzle.eyes}
                        mouth={puzzle.mouth}
                        isFollowing
                        eyeClassName={cn(
                            isFresh && 'motion-safe:animate-eye-open',
                        )}
                    />
                </Drawing>
            )}
        </div>
    );
}
