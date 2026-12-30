import { ArrowRight } from 'lucide-react';
import type { ReactNode } from 'react';
import BlockButton from '@/components/blokpuzzel/block-button';
import Tower from '@/components/blokpuzzel/tower';
import { t } from '@/lib/blokpuzzel/language';
import type { BlockColor, Player } from '@/lib/blokpuzzel/types';
import { cn } from '@/lib/utils';
import { create, show } from '@/routes/family';

const EXAMPLES: { color: BlockColor; blocks: number }[] = [
    { color: 'white', blocks: 3 },
    { color: 'yellow', blocks: 2 },
    { color: 'orange', blocks: 1 },
];

type Props = {
    player: Player | null;
    isFresh: boolean;
    /** The button to play on. */
    children: ReactNode;
};

/** After the party for the puzzle of the day: play together, or just play on. */
export default function FinishOffer({ player, isFresh, children }: Props) {
    return (
        <section
            aria-label={t.finish.label}
            className={cn(
                'relative z-1 flex flex-1 flex-col justify-end pb-[5px] portrait:col-[1/-1] portrait:row-start-5',
                isFresh && 'motion-safe:animate-after',
            )}
        >
            <div className="mb-6 flex items-end gap-5 portrait:mb-4 sideways:hidden">
                {!player && (
                    <div
                        className="flex flex-none gap-2 portrait:hidden"
                        aria-hidden="true"
                    >
                        {EXAMPLES.map(({ color, blocks }, index) => (
                            <div
                                key={color}
                                className="text-center text-sm/4 font-bold"
                            >
                                <Tower
                                    size="mini"
                                    color={color}
                                    days={Array<string>(blocks).fill('')}
                                    height={4}
                                    hasCrown={index === 0}
                                />
                                <span className="mt-2 block">
                                    {t.finish.examples[index]}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
                <div>
                    <h2 className="text-2xl/7 font-extrabold">
                        {player ? t.finish.grown : t.finish.whoIsHighest}
                    </h2>
                    {/* On a small phone the figure needs the room. */}
                    <p className="mt-2 text-base/5.5 [@media(orientation:portrait)_and_(max-height:700px)]:hidden">
                        {player ? t.finish.seeHowHigh : t.finish.explanation}
                    </p>
                </div>
            </div>
            <BlockButton
                size="lg"
                href={player ? show() : create()}
                className="w-full sideways:h-11"
                iconAfter={<ArrowRight className="size-5" />}
            >
                {player ? t.finish.seeTowers : t.finish.withFamily}
            </BlockButton>
            <p
                className={cn(
                    'mt-[15px] mb-5 text-center text-base/5 sideways:mt-2.5 sideways:mb-2',
                    player && 'invisible h-0',
                )}
            >
                {t.finish.noDetails}
            </p>
            {children}
        </section>
    );
}
