import { MiniFigure } from '@/components/blokpuzzel/figure';
import { DAILY, FREE } from '@/components/blokpuzzel/game/use-game';
import type { Game } from '@/components/blokpuzzel/game/use-game';
import { CalendarIcon } from '@/components/blokpuzzel/icons';
import RailTile from '@/components/blokpuzzel/rail-tile';
import { FREE_ICON, PUZZLES } from '@/lib/blokpuzzel/levels';

const mini =
    'min-h-0 w-14 flex-1 portrait:w-full portrait:max-w-11 sideways:w-9';

/** All puzzles: today's, free building and the fixed ones. */
export default function Rail({ game, date }: { game: Game; date: string }) {
    const { daily, finished, level, open } = game;
    const isDailyDone = finished.includes(daily.id);

    const tile = (
        id: string,
        name: string,
        icon: React.ReactNode,
        label: string,
        isDone: boolean,
    ) => (
        <RailTile
            key={id}
            label={name}
            icon={icon}
            aria-label={isDone ? `${label}, af` : label}
            current={level === id ? 'true' : undefined}
            onClick={() => open(id)}
            className="min-h-0 w-full shrink grow-0 basis-23 gap-1 py-1.5 portrait:min-w-0 portrait:flex-1 portrait:rounded-[14px] portrait:px-1 portrait:py-2 sideways:p-1.5 portrait:[&>span]:hidden sideways:[&>span]:hidden"
        />
    );

    return (
        <nav
            aria-label="Puzzels"
            className="flex min-h-0 flex-1 flex-col gap-1 portrait:col-[1/-1] portrait:row-start-2 portrait:flex-row portrait:gap-0 sideways:grid sideways:auto-rows-fr sideways:grid-cols-2"
        >
            {tile(
                DAILY,
                'Vandaag',
                isDailyDone ? (
                    <MiniFigure puzzle={daily} isDone className={mini} />
                ) : (
                    <CalendarIcon
                        day={Number(date.slice(-2))}
                        className={mini}
                    />
                ),
                'Puzzel van vandaag',
                isDailyDone,
            )}
            {tile(
                FREE,
                'Vrij',
                <MiniFigure puzzle={FREE_ICON} isDone className={mini} />,
                'Vrij bouwen',
                false,
            )}
            {PUZZLES.map((puzzle) => {
                const isDone = finished.includes(puzzle.id);

                return tile(
                    puzzle.id,
                    puzzle.name,
                    <MiniFigure
                        puzzle={puzzle}
                        isDone={isDone}
                        className={mini}
                    />,
                    puzzle.name,
                    isDone,
                );
            })}
        </nav>
    );
}
