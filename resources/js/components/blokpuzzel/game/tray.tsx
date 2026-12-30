import { t } from '@/lib/blokpuzzel/language';
import { PAINT_COLORS } from '@/lib/blokpuzzel/palette';
import { sizeOf } from '@/lib/blokpuzzel/shape';
import type { BlockColor, Cell } from '@/lib/blokpuzzel/types';
import type { ElementSize } from '@/hooks/use-element-size';
import { cn } from '@/lib/utils';

export const PALETTE_HEIGHT = 40;

/** The biggest cell at which all loose pieces fit in the tray. */
export function trayCellSize(
    pieces: { cells: Cell[] }[],
    { width, height, gap }: ElementSize,
    biggest: number,
): number {
    const smallest = 12;

    for (let size = Math.floor(biggest); size > smallest; size--) {
        let x = 0;
        let y = 0;
        let line = 0;
        let fits = true;

        for (const { cells } of pieces) {
            const { rows, cols } = sizeOf(cells);

            if (x > 0 && x + cols * size > width) {
                y += line + gap;
                x = 0;
                line = 0;
            }

            fits &&= cols * size <= width;
            x += cols * size + gap;
            line = Math.max(line, rows * size);
        }

        if (fits && y + line <= height) {
            return size;
        }
    }

    return smallest;
}

/** The paint for free building. Without a choice every shape has its own color. */
export function Palette({
    chosen,
    onChoose,
}: {
    chosen: BlockColor | null;
    onChoose?: (color: BlockColor) => void;
}) {
    return (
        <div
            role="group"
            aria-label={t.play.color}
            className="flex w-full flex-none gap-1 portrait:justify-center"
        >
            {PAINT_COLORS.map((color) => (
                <button
                    key={color}
                    type="button"
                    aria-label={t.colors[color]}
                    aria-pressed={color === chosen}
                    onClick={() => onChoose?.(color)}
                    style={{ backgroundColor: `var(--color-block-${color})` }}
                    className={cn(
                        'h-10 max-w-10 flex-1 cursor-pointer rounded-xl shadow-[inset_0_-5px_0_rgb(16_16_74/.22)] focused:focus-line',
                        color === chosen &&
                            'shadow-[inset_0_0_0_4px_var(--color-dark),inset_0_0_0_7px_#fff]',
                    )}
                />
            ))}
        </div>
    );
}
