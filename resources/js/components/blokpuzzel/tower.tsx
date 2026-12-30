import { cva } from 'class-variance-authority';
import type { CSSProperties, ReactNode } from 'react';
import { Crown } from '@/components/blokpuzzel/icons';
import { blockStyle } from '@/lib/blokpuzzel/palette';
import type { BlockColor } from '@/lib/blokpuzzel/types';
import { cn } from '@/lib/utils';

/** Everything is measured in em; the letter size of the tower is the size of one place. */
const towerVariants = cva('flex flex-col-reverse bg-slot', {
    variants: {
        size: {
            default:
                'rounded-[.25em] p-[.0682em] text-[length:var(--place,88px)] [--gap:.0455em] [--hollow:.16em] [--round:.17em] [--wide:1em]',
            mini: 'rounded-xl p-1 text-[36px] [--gap:2px] [--hollow:8px] [--round:8px] [--wide:28px]',
        },
    },
});

function Place({ children }: { children?: ReactNode }) {
    return (
        <div className="relative grid h-[1em] w-(--wide) place-items-center">
            <div className="absolute inset-(--gap) rounded-(--hollow) bg-cell" />
            {children}
        </div>
    );
}

/** One finished puzzle of the day, in the color of the player. */
export function DayBlock({
    day,
    isFalling = false,
    className,
}: {
    day?: string;
    isFalling?: boolean;
    className?: string;
}) {
    return (
        <div
            className={cn(
                'relative mb-[.0455em] h-[.8864em] w-[calc(var(--wide,1em)-.068em)] rounded-(--round) bg-block text-dark shadow-[0_.0682em_0_var(--lip)]',
                isFalling && 'motion-safe:animate-drop',
                className,
            )}
        >
            {day && (
                <span className="absolute inset-0 grid place-items-center text-[length:min(24px,.3077em)] font-extrabold">
                    {day}
                </span>
            )}
        </div>
    );
}

type Props = {
    color: BlockColor;
    /** The days with a finished puzzle, from the bottom up. Mini towers have no days on them. */
    days: string[];
    height: number;
    size?: 'default' | 'mini';
    /** Today is not built yet. */
    waitingFor?: string;
    /** The highest block has just been built. */
    isLastFalling?: boolean;
    /** Shows the last block on its way down, for the state sheet. */
    isLastHovering?: boolean;
    hasCrown?: boolean;
};

/** One block for every puzzle of the day, Monday to Sunday. */
export default function Tower({
    color,
    days,
    height,
    size = 'default',
    waitingFor,
    isLastFalling,
    isLastHovering,
    hasCrown,
}: Props) {
    const isMini = size === 'mini';

    return (
        <div
            className="flex flex-col items-center"
            style={blockStyle(color) as CSSProperties}
        >
            {hasCrown && !isMini && (
                <Crown className="relative z-1 mb-[-.1023em] h-[.7273em] w-[.932em] text-[length:var(--place,88px)]" />
            )}
            <div className={towerVariants({ size })}>
                {Array.from({ length: height }, (_, index) => {
                    const isLast = index === days.length - 1;

                    if (index < days.length) {
                        return (
                            <Place key={index}>
                                {isLast && isLastHovering && (
                                    <div className="absolute inset-(--gap) rounded-(--hollow) bg-shade/40" />
                                )}
                                <DayBlock
                                    day={isMini ? undefined : days[index]}
                                    isFalling={isLast && isLastFalling}
                                    className={cn(
                                        isLast &&
                                            isLastHovering &&
                                            'z-1 translate-x-2.5 -translate-y-6.5 rotate-5',
                                    )}
                                />
                            </Place>
                        );
                    }

                    if (index === days.length && waitingFor) {
                        return (
                            <Place key={index}>
                                <div className="relative grid size-[.9091em] place-items-center rounded-(--hollow) border-3 border-dashed border-board-ink">
                                    <span className="text-[length:min(24px,.3077em)] font-extrabold">
                                        {waitingFor}
                                    </span>
                                </div>
                            </Place>
                        );
                    }

                    return (
                        <Place key={index}>
                            {index === days.length && hasCrown && isMini && (
                                <Crown className="relative mb-px h-5.5 w-7 self-end" />
                            )}
                        </Place>
                    );
                })}
            </div>
        </div>
    );
}
