import { ArrowRight } from 'lucide-react';
import { useEffect } from 'react';
import type { CSSProperties } from 'react';
import BlockButton from '@/components/blokpuzzel/block-button';
import Brand from '@/components/blokpuzzel/brand';
import { FamilyCode } from '@/components/blokpuzzel/code-word';
import FaceBlock from '@/components/blokpuzzel/face-block';
import FamilyParty, {
    TowerConfetti,
} from '@/components/blokpuzzel/family-party';
import Figure, { BoardShape, Drawing } from '@/components/blokpuzzel/figure';
import { DAILY } from '@/components/blokpuzzel/game/use-game';
import { CalendarIcon, TowersIcon } from '@/components/blokpuzzel/icons';
import Name from '@/components/blokpuzzel/name';
import RailTile from '@/components/blokpuzzel/rail-tile';
import ReminderOffer from '@/components/blokpuzzel/reminder-offer';
import Screen from '@/components/blokpuzzel/screen';
import Title from '@/components/blokpuzzel/title';
import Tower from '@/components/blokpuzzel/tower';
import { useIsMobile } from '@/hooks/use-mobile';
import { useNewDay } from '@/hooks/use-new-day';
import { useSyncProgress } from '@/hooks/use-sync-progress';
import { t } from '@/lib/blokpuzzel/language';
import { buildPuzzle } from '@/lib/blokpuzzel/levels';
import { useProgress } from '@/lib/blokpuzzel/progress';
import { playSound } from '@/lib/blokpuzzel/sounds';
import { listNames } from '@/lib/blokpuzzel/text';
import type { Card, DailyPuzzle, Puzzle } from '@/lib/blokpuzzel/types';
import { cn } from '@/lib/utils';
import { play } from '@/routes';
import { code, show, who } from '@/routes/family';

type Member = Card & { days: string[]; isYou: boolean };

type Props = {
    family: { name: string; code: string[] };
    player: Card;
    puzzle: DailyPuzzle;
    solvedToday: boolean;
    /** The highest tower first. */
    members: Member[];
    /** How many blocks fit in a tower. */
    height: number;
    today: { label: string; day: number; tomorrow: number };
    weekIsFinished: boolean;
    winnerIds: number[];
    /** The block of today is new since the last time. */
    justBuilt: boolean;
};

function Menu({ player, day }: { player: Card; day: number }) {
    return (
        <nav
            aria-label={t.show.menu}
            className="flex justify-between gap-2 xl:mt-8 xl:flex-1 xl:flex-col xl:justify-start"
        >
            <RailTile
                href={play()}
                aria-label={t.show.playLabel}
                label={t.show.play}
                icon={<CalendarIcon day={day} className="size-12" />}
            />
            <RailTile
                href={show()}
                current="page"
                label={t.show.family}
                icon={<TowersIcon className="size-12" />}
            />
            <ReminderOffer
                className="mt-6 flex w-24 flex-col gap-4 text-center text-sm/4.5 max-xl:hidden"
                buttonClassName="flex-col gap-1.5 px-1 py-2.5 text-sm/4.5"
                iconClassName="size-6"
            />
            <RailTile
                href={who()}
                aria-label={t.show.switchPlayer(player.name)}
                label={
                    <Name width={92} sizes={[14, 12]}>
                        {player.name}
                    </Name>
                }
                icon={<FaceBlock color={player.color} size="menu" />}
                className="px-0.5 xl:mt-auto"
            />
        </nav>
    );
}

/** The figure of today, on a field of at most eight by eight. */
function TodaysFigure({ puzzle, isDone }: { puzzle: Puzzle; isDone: boolean }) {
    const cell = Math.min(64, 320 / puzzle.rows, 360 / puzzle.cols);
    const style = {
        width: `min(${puzzle.cols * cell}px, 100vw - 48px)`,
        aspectRatio: `${puzzle.cols}/${puzzle.rows}`,
    };

    return (
        <div className="ml-1.5" style={style}>
            {isDone ? (
                <Figure puzzle={puzzle} className="size-full" />
            ) : (
                <Drawing puzzle={puzzle} className="size-full">
                    <BoardShape cells={puzzle.cells} />
                </Drawing>
            )}
        </div>
    );
}

export default function ShowFamily({
    family,
    player,
    puzzle: dailyPuzzle,
    solvedToday,
    members,
    height,
    today,
    weekIsFinished,
    winnerIds,
    justBuilt,
}: Props) {
    const isMobile = useIsMobile();
    const puzzle = buildPuzzle(dailyPuzzle);
    const known = solvedToday ? [puzzle.id] : [];
    const { progress, update } = useProgress(
        { id: player.id, finished: known },
        puzzle.id,
    );

    useNewDay(dailyPuzzle.date);
    // Finished just now, but the server did not hear about it yet.
    useSyncProgress(
        player.id,
        progress.finished.filter((id) => id === puzzle.id),
        known,
    );

    const winners = members.filter(({ id }) => winnerIds.includes(id));
    const hasParty = weekIsFinished && winners.length > 0;
    /** The party starts when the block is down. */
    useEffect(() => {
        if (justBuilt) {
            playSound('land');
        }

        if (hasParty) {
            const timer = setTimeout(
                () => playSound('party'),
                justBuilt ? 900 : 0,
            );

            return () => clearTimeout(timer);
        }
    }, [justBuilt, hasParty]);

    const ownDays = members.find(({ isYou }) => isYou)?.days ?? [];
    const isAlone = members.length === 1;

    const tomorrow = isAlone ? t.show.tomorrowAlone : t.show.tomorrowAll;

    const explanation = ((): [string, string] => {
        if (hasParty) {
            return [
                t.show.weekDone,
                isAlone
                    ? t.show.lookHowHigh
                    : t.show.highest(listNames(winners), winners.length),
            ];
        }

        return [
            t.show.everyPuzzle,
            isAlone ? t.show.yoursOnSunday : t.show.whoOnSunday,
        ];
    })();

    return (
        <Screen
            title={family.name}
            className="flex flex-col gap-6 xl:grid xl:grid-cols-[96px_minmax(0,1fr)_376px] xl:gap-x-8"
        >
            <div className="flex flex-col gap-4 xl:gap-0">
                <Brand />
                <Menu player={player} day={today.day} />
            </div>

            <section
                aria-label={t.show.towers}
                className={cn(
                    'relative flex min-w-0 items-end justify-around [--place:min(88px,calc((100vw-32px)/(var(--count)*1.25)))] max-xl:order-1 xl:justify-between xl:px-4 xl:pt-[70px]',
                    // Below the buttons next to the logo, with a crown as well.
                    hasParty
                        ? 'xl:[--place:clamp(56px,calc((100dvh-254px)/7.7),88px)]'
                        : 'xl:[--place:clamp(56px,calc((100dvh-254px)/7),88px)]',
                )}
                style={{ '--count': members.length } as CSSProperties}
            >
                {hasParty && (
                    <div className="absolute inset-0 max-xl:hidden">
                        <TowerConfetti
                            members={members}
                            winners={winnerIds.length}
                        />
                    </div>
                )}
                {members.map(({ id, name, color, days, isYou }) => {
                    const isWinner = hasParty && winnerIds.includes(id);
                    const count = days.length;

                    return (
                        <article
                            key={id}
                            aria-label={(isWinner
                                ? t.show.firstTower
                                : t.show.tower)(name, count)}
                            className="relative flex w-[calc(var(--place)*1.1364)] flex-col items-center xl:w-25"
                        >
                            <Tower
                                color={color}
                                days={days}
                                height={height}
                                waitingFor={
                                    isYou && !solvedToday
                                        ? today.label
                                        : undefined
                                }
                                isLastFalling={isYou && justBuilt}
                                hasCrown={isWinner}
                            />
                            <div className="mt-4 flex items-center justify-center gap-2.5 max-md:flex-col max-md:gap-1">
                                <FaceBlock
                                    color={color}
                                    className="max-md:h-10 max-md:w-11 max-md:rounded-xl max-md:[&>svg]:size-9.5"
                                />
                                <span className="text-[40px]/11 font-extrabold max-md:text-2xl/7">
                                    {count}
                                </span>
                            </div>
                            <Name
                                width={
                                    isMobile
                                        ? Math.min(
                                              132,
                                              Math.floor(320 / members.length),
                                          )
                                        : 132
                                }
                                className="-mx-4 mt-2 h-11 pt-0.5 text-center leading-5 font-bold xl:h-6"
                            >
                                {name}
                            </Name>
                        </article>
                    );
                })}
            </section>

            <section className="flex flex-col max-xl:contents">
                <header>
                    <Title className="wrap-break-word">{family.name}</Title>
                    <p className="mt-2">
                        {explanation[0]}
                        <br />
                        {explanation[1]}
                    </p>
                    <div className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-3">
                        <FamilyCode words={family.code} />
                        <BlockButton
                            look="quiet"
                            size="sm"
                            href={code()}
                            className="sm:ml-auto max-xl:sm:ml-4"
                        >
                            {t.show.shareCode}
                        </BlockButton>
                    </div>
                </header>

                {hasParty ? (
                    <div className="flex flex-1 flex-col max-xl:order-1">
                        <FamilyParty
                            members={members}
                            winnerIds={winnerIds}
                            total={members.reduce(
                                (total, { days }) => total + days.length,
                                0,
                            )}
                        />
                        <section
                            aria-label={t.show.tomorrow}
                            className="mt-6 flex items-center gap-4 pt-2"
                        >
                            <CalendarIcon
                                day={today.tomorrow}
                                className="-ml-[3px] size-16 flex-none"
                            />
                            <p>
                                {tomorrow[0]}
                                <br />
                                {tomorrow[1]}
                            </p>
                        </section>
                    </div>
                ) : (
                    <section
                        aria-label={t.show.daily}
                        className="flex flex-1 flex-col justify-end pt-6"
                    >
                        <TodaysFigure puzzle={puzzle} isDone={solvedToday} />
                        <h2 className="mt-5 text-2xl/7.5 font-extrabold">
                            {solvedToday
                                ? t.show.wellBuilt(player.name)
                                : t.show.joinIn(player.name)}
                        </h2>
                        <p className="mt-1">
                            {solvedToday && t.show.newTomorrow}
                            {!solvedToday &&
                                (ownDays.length === 0
                                    ? t.show.firstBlock(puzzle.fullName)
                                    : t.show.growsWith(puzzle.fullName))}
                        </p>
                        <div className="mt-6 pb-[5px]">
                            <BlockButton
                                size="2xl"
                                href={play()}
                                onClick={() => {
                                    if (!solvedToday) {
                                        update((old) => ({
                                            ...old,
                                            level: DAILY,
                                        }));
                                    }
                                }}
                                iconAfter={<ArrowRight className="size-6" />}
                            >
                                {solvedToday
                                    ? t.show.goOn
                                    : t.show.build(puzzle.fullName)}
                            </BlockButton>
                        </div>
                    </section>
                )}
            </section>

            <ReminderOffer className="order-2 flex flex-col items-start gap-3 pb-[5px] text-base/5.5 xl:hidden" />
        </Screen>
    );
}
