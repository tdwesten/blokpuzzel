import type { PointerEvent } from 'react';
import Piece, { PieceSlot } from '@/components/blokpuzzel/piece';
import type { GamePiece } from '@/components/blokpuzzel/game/use-game';
import { sizeOf } from '@/lib/blokpuzzel/shape';
import { cn } from '@/lib/utils';

type Props = {
    piece: GamePiece;
    label: string;
    /** The size of a cell, in pixels. */
    size: number;
    isHeld?: boolean;
    isLocked?: boolean;
    onPointerDown?: (event: PointerEvent<HTMLButtonElement>) => void;
    /** Only for the keyboard: a pointer taps through the drag. */
    onKeyTap?: () => void;
    'data-force'?: string;
};

/** A piece you can pick up. In the tray it lies loose, on the board it has a place. */
export default function PieceButton({
    piece,
    label,
    size,
    isHeld = false,
    isLocked = false,
    onPointerDown,
    onKeyTap,
    ...props
}: Props) {
    const { cells, color, at, key } = piece;
    const { rows, cols } = sizeOf(cells);

    return (
        <button
            type="button"
            data-piece={key}
            aria-label={label}
            disabled={isLocked}
            onPointerDown={onPointerDown}
            onClick={(event) => {
                if (event.detail === 0) {
                    onKeyTap?.();
                }
            }}
            className={cn(
                'touch-none outline-none',
                at
                    ? 'pointer-events-none absolute focus-visible:z-1 [&_path]:pointer-events-auto [&_path]:cursor-grab [&_rect]:pointer-events-auto [&_rect]:cursor-grab'
                    : 'relative flex-none cursor-grab transition-[translate] duration-150 after:absolute after:-inset-[9px] motion-reduce:transition-none over:-translate-y-1',
                isLocked && '[&_path]:cursor-default [&_rect]:cursor-default',
            )}
            style={{
                width: cols * size,
                height: rows * size,
                left: at ? at[1] * size : undefined,
                top: at ? at[0] * size : undefined,
            }}
            {...props}
        >
            {isHeld && !at && (
                <span className="absolute inset-0">
                    <PieceSlot cells={cells} />
                </span>
            )}
            <Piece
                cells={cells}
                color={color}
                className={cn(isHeld && 'opacity-0')}
                ring={{
                    gap: at
                        ? 'fill-cell stroke-cell'
                        : 'fill-board stroke-board',
                }}
            />
        </button>
    );
}

/** A piece in the air, as big as on the board. It hangs crooked where it does not fit. */
export function HeldPiece({
    piece,
    conflicts = [],
}: {
    piece: Pick<GamePiece, 'cells' | 'color'>;
    conflicts?: GamePiece['cells'];
}) {
    return (
        <div
            className={cn(
                'size-full drop-shadow-[0_14px_8px_rgb(0_0_0/.28)] transition-[rotate] duration-150 motion-reduce:transition-none',
                conflicts.length > 0 && '-rotate-7',
            )}
        >
            <Piece
                cells={piece.cells}
                color={piece.color}
                crosses={conflicts}
            />
        </div>
    );
}
