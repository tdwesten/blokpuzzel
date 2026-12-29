import type { CSSProperties } from 'react';
import { blockStyle } from '@/lib/blokpuzzel/palette';
import type { BlockColor } from '@/lib/blokpuzzel/types';
import { cn } from '@/lib/utils';

export type Snippet = {
    /** The middle, in pixels. */
    x: number;
    y: number;
    size?: number;
    turn: number;
    color: BlockColor;
    /** Where it flies in from, relative to its place. */
    from?: [number, number];
};

/** Little blocks in the colors of whoever has something to celebrate. */
export default function Confetti({
    snippets,
    isFlying = false,
}: {
    snippets: Snippet[];
    isFlying?: boolean;
}) {
    return (
        <div
            className="pointer-events-none absolute inset-0"
            aria-hidden="true"
        >
            {snippets.map(({ x, y, size = 16, turn, color, from }) => (
                <i
                    key={`${x} ${y}`}
                    className={cn(
                        'absolute -translate-1/2 rounded-[28%] bg-block lip-3',
                        isFlying && 'motion-safe:animate-burst',
                    )}
                    style={
                        {
                            ...blockStyle(color),
                            left: x,
                            top: y,
                            width: size,
                            height: size,
                            rotate: `${turn}deg`,
                            '--from-x': `${from?.[0] ?? 0}px`,
                            '--from-y': `${from?.[1] ?? 0}px`,
                        } as CSSProperties
                    }
                />
            ))}
        </div>
    );
}
