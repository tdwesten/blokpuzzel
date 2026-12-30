import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import type { CSSProperties } from 'react';
import BlockButton from '@/components/blokpuzzel/block-button';
import Brand from '@/components/blokpuzzel/brand';
import FallingPieces from '@/components/blokpuzzel/falling-pieces';
import Figure, {
    BoardShape,
    Drawing,
    FigureFace,
} from '@/components/blokpuzzel/figure';
import {
    DAILY,
    FREE,
    nextPuzzle,
    placementsOf,
} from '@/components/blokpuzzel/game/use-game';
import { PieceShape } from '@/components/blokpuzzel/piece';
import Screen from '@/components/blokpuzzel/screen';
import Title from '@/components/blokpuzzel/title';
import { useNewDay } from '@/hooks/use-new-day';
import { useSyncProgress } from '@/hooks/use-sync-progress';
import { t } from '@/lib/blokpuzzel/language';
import { buildPuzzle, PUZZLES } from '@/lib/blokpuzzel/levels';
import { useProgress } from '@/lib/blokpuzzel/progress';
import { cellKey, moveTo, rotate } from '@/lib/blokpuzzel/shape';
import { textWidth } from '@/lib/blokpuzzel/text';
import type { DailyPuzzle, Player, Puzzle } from '@/lib/blokpuzzel/types';
import { cn } from '@/lib/utils';
import { play } from '@/routes';
import { join, show } from '@/routes/family';

type Props = { puzzle: DailyPuzzle; player: Player | null };

/** The letters of the heading are closer together than usual. */
const SPACING = 0.97;

const [HOUSE, FISH, ROCKET] = PUZZLES;

/** As big as its cells, see --cell-size on the row of figures. */
const sizeOnRow = ({ cols, rows }: Puzzle): CSSProperties => ({
    width: `calc(var(--cell-size) * ${cols})`,
    height: `calc(var(--cell-size) * ${rows})`,
});

/** The small house and rocket on both sides of today's figure. */
const besideOnPhone = 'max-md:[--cell-size:calc(var(--unit)*.36)]';
const falling =
    "absolute inset-0 transition-[translate] duration-200 group-has-[a[href$='/spelen']:hover]/landing:translate-y-2.5 motion-reduce:transition-none";

type Visit = 'new' | 'started' | 'done';

/**
 * On a phone everything is as big as the room between the text and the buttons. One --unit is a cell
 * of a figure of five by five. Any other figure is just as wide or high, and a finished one is alone.
 */
function phoneSizes({ rows, cols }: Puzzle, visit: Visit): CSSProperties {
    const part =
        (5 / Math.max(5, rows, cols)) * (visit === 'started' ? 1.11 : 1);

    return {
        '--unit':
            'clamp(21px, min(calc((100vw - 36px) / 9.42), calc((100svh - 471px) / 9.3)), 52px)',
        '--phone-cell':
            visit === 'done'
                ? `clamp(30px, min(calc((100vw - 75px) / ${cols}), calc((100svh - 505px) / ${rows})), 72px)`
                : `calc(var(--unit) * ${part})`,
    } as CSSProperties;
}

export default function Home({ puzzle: dailyPuzzle, player }: Props) {
    const daily = buildPuzzle(dailyPuzzle);
    const { progress, finished, update } = useProgress(player, daily.id);
    const placements = placementsOf(daily, progress, finished);
    const loose = daily.pieces
        .map((piece, index) => ({ ...piece, ...placements[index] }))
        .filter(({ at }) => !at);
    const isDone = finished.includes(daily.id) || loose.length === 0;
    const isStarted = !isDone && loose.length < daily.pieces.length;
    const next = nextPuzzle(DAILY, finished);

    useNewDay(dailyPuzzle.date, ['puzzle', 'player']);
    useSyncProgress(
        player?.id ?? null,
        progress.finished,
        player?.finished ?? [],
    );

    const visit = isDone ? 'done' : isStarted ? 'started' : 'new';
    const lines = {
        new: t.home.headingNew,
        started: t.home.headingStarted,
        done: t.home.headingDone,
    }[visit](daily.fullName);
    const intro = {
        new: t.home.introNew,
        started: t.home.introStarted(loose.length, daily.fullName),
        done: t.home.introDone,
    }[visit];
    const startLabel = {
        new: t.home.start,
        started: t.home.goOn,
        done: next ? t.home.nextPuzzle : t.home.freeBuilding,
    }[visit];

    const start = () =>
        update((old) => ({
            ...old,
            level: isDone ? (next?.id ?? FREE) : DAILY,
        }));

    const looksUp = {
        look: [4, -11] as [number, number],
        isFollowing: true,
    };
    const blinks = { eyeClassName: 'motion-safe:animate-blink' };

    return (
        <Screen
            title={t.home.title}
            className="group/landing relative flex flex-col max-md:pb-5 max-md:text-center xl:h-dvh xl:min-h-[800px] xl:overflow-hidden"
            style={phoneSizes(daily, visit)}
        >
            <Brand isHome />
            {/* On a phone the figures come in between, so there this is no box of its own. */}
            <section className="relative z-1 mt-8 max-md:contents xl:w-[680px]">
                <Title
                    className="-ml-[.036em] text-[length:min(84px,calc((100vw-64px)/var(--letters)))]/[1] tracking-[-.03em]! whitespace-nowrap [word-spacing:.06em] max-md:-mx-2 max-md:mt-4 max-md:text-[length:min(48px,calc((100vw-24px)/var(--letters)))]/12 xl:text-[length:min(84px,calc(660px/var(--letters)))]/[1]"
                    style={
                        {
                            '--letters':
                                Math.max(...lines.map(textWidth)) * SPACING,
                        } as CSSProperties
                    }
                >
                    {lines[0]}
                    <br />
                    {lines[1]}
                </Title>
                <p className="mt-4 text-[22px]/7.5 max-md:mt-2 max-md:text-[17px]/6 max-md:text-balance">
                    {intro}
                </p>
                <div className="mt-7 flex flex-wrap items-center gap-5 max-md:order-2 max-md:mx-auto max-md:w-full max-md:max-w-120 max-md:flex-col max-md:flex-nowrap max-md:items-stretch max-md:gap-5.5">
                    <BlockButton
                        size="hero"
                        href={play()}
                        onClick={start}
                        className={cn(
                            isDone ? 'px-9' : 'px-15',
                            'max-md:h-18 max-md:px-5 max-md:text-[26px]',
                        )}
                        iconAfter={<ArrowRight className="size-7" />}
                    >
                        {startLabel}
                    </BlockButton>
                    <BlockButton
                        look="outline"
                        href={player ? show() : join()}
                        className="h-auto min-h-13 px-4.5 py-1 whitespace-normal"
                    >
                        {player
                            ? t.home.toFamily(player.familyName)
                            : t.home.haveCode}
                    </BlockButton>
                </div>
                <p className="mt-6.5 text-xl/7 max-md:order-3 max-md:mt-6.25 max-md:text-[15px]/5.5 max-md:text-balance">
                    <b className="block font-extrabold max-md:text-base/5.5">
                        {player
                            ? t.home.playsAs(player.name)
                            : t.home.freeToTry}
                    </b>
                    {player && t.home.towerGrows}
                    {!player &&
                        (visit === 'new' ? t.home.noDetails : t.home.kept)}
                </p>
            </section>

            <div
                className={cn(
                    'mt-auto flex items-end justify-between md:pt-10 md:pb-3 xl:absolute xl:inset-x-[37px] xl:bottom-[37px] xl:p-0',
                    'max-md:order-1 max-md:mx-0.5 md:[--cell-size:min(44px,calc((100vw-74px)/27.4))]',
                    isDone
                        ? 'max-md:justify-center max-md:pt-8'
                        : 'max-md:pt-[calc(var(--unit)*4.3)]',
                    // The figure itself is bigger then.
                    visit === 'started' && 'max-md:pt-[calc(var(--unit)*3.75)]',
                )}
            >
                {[HOUSE, FISH].map((figure) => (
                    <div
                        key={figure.id}
                        style={sizeOnRow(figure)}
                        className={
                            figure === HOUSE && !isDone
                                ? besideOnPhone
                                : 'max-md:hidden'
                        }
                    >
                        <Figure
                            puzzle={figure}
                            label={t.figureDone(figure)}
                            isFollowing
                            className="size-full"
                        />
                    </div>
                ))}
                <Link
                    href={play()}
                    onClick={start}
                    tabIndex={-1}
                    aria-label={t.home.ofToday(daily.fullName)}
                    className="relative block max-md:[--cell-size:var(--phone-cell)]"
                    style={sizeOnRow(daily)}
                >
                    {isDone ? (
                        <Figure
                            puzzle={daily}
                            className="size-full"
                            {...looksUp}
                            {...blinks}
                        />
                    ) : (
                        <Drawing puzzle={daily} className="size-full">
                            <BoardShape cells={daily.cells} />
                            {daily.pieces.map(({ cells, color }, index) => {
                                const { at, turns } = placements[index];

                                return (
                                    at && (
                                        <PieceShape
                                            key={cellKey(at) + color}
                                            cells={moveTo(
                                                rotate(cells, turns),
                                                at,
                                            )}
                                            color={color}
                                        />
                                    )
                                );
                            })}
                            <FigureFace
                                eyes={daily.eyes}
                                mouth={null}
                                {...looksUp}
                                {...blinks}
                            />
                        </Drawing>
                    )}
                    {!isDone && (
                        <>
                            <FallingPieces
                                puzzle={daily}
                                pieces={loose}
                                className={cn(falling, 'max-xl:hidden')}
                            />
                            <FallingPieces
                                isOnPhone
                                puzzle={daily}
                                pieces={loose}
                                className={cn(falling, 'md:hidden')}
                            />
                        </>
                    )}
                </Link>
                <div
                    style={sizeOnRow(ROCKET)}
                    className={isDone ? 'max-md:hidden' : besideOnPhone}
                >
                    <Figure
                        puzzle={ROCKET}
                        label={t.figureDone(ROCKET)}
                        isFollowing
                        className="size-full"
                    />
                </div>
            </div>
        </Screen>
    );
}
