import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import type { CSSProperties } from 'react';
import BlockButton from '@/components/blokpuzzel/block-button';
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
import Logo from '@/components/blokpuzzel/logo';
import { PieceShape } from '@/components/blokpuzzel/piece';
import Screen from '@/components/blokpuzzel/screen';
import Title from '@/components/blokpuzzel/title';
import { useNewDay } from '@/hooks/use-new-day';
import { useSyncProgress } from '@/hooks/use-sync-progress';
import { buildPuzzle, PUZZLES } from '@/lib/blokpuzzel/levels';
import { useProgress } from '@/lib/blokpuzzel/progress';
import { cellKey, moveTo, rotate } from '@/lib/blokpuzzel/shape';
import {
    capitalize,
    countBlocks,
    nounFor,
    pronounFor,
} from '@/lib/blokpuzzel/text';
import type { DailyPuzzle, Player, Puzzle } from '@/lib/blokpuzzel/types';
import { cn } from '@/lib/utils';
import { play } from '@/routes';
import { join, show } from '@/routes/family';

type Props = { puzzle: DailyPuzzle; player: Player | null };

/** So many letters of the biggest size fit on one line. */
const LETTERS_ON_LINE = 13;

const [HOUSE, FISH, ROCKET] = PUZZLES;

/** As big as its cells, see --cell-size on the row of figures. */
const sizeOnRow = ({ cols, rows }: Puzzle): CSSProperties => ({
    width: `calc(var(--cell-size) * ${cols})`,
    height: `calc(var(--cell-size) * ${rows})`,
});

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

    const lines = ((): [string, string] => {
        if (isDone) {
            return [`Jouw ${nounFor(daily)}`, 'is af!'];
        }

        return isStarted
            ? ['Maak vandaag', `${daily.fullName} af`]
            : ['Bouw vandaag', daily.fullName];
    })();
    const letters = Math.max(...lines.map((line) => line.length));

    const intro = (() => {
        if (isDone) {
            return 'Morgen staat er een nieuwe puzzel klaar.';
        }

        return isStarted
            ? `Nog ${countBlocks(loose.length)}, dan is ${pronounFor(daily)} klaar.`
            : 'Elke dag een nieuwe puzzel van blokjes.';
    })();

    const startLabel = (() => {
        if (isDone) {
            return next ? 'Volgende puzzel' : 'Vrij bouwen';
        }

        return isStarted ? 'Ga verder' : 'Start';
    })();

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
            title="Elke dag een nieuwe puzzel"
            className="group/landing relative flex flex-col xl:h-dvh xl:min-h-[800px] xl:overflow-hidden"
        >
            <Logo isHome />
            <section className="relative z-1 mt-8 xl:w-[660px]">
                <Title
                    className="-ml-[.036em] text-[length:calc(min(84px,12.6vw)*var(--fit))]/[1] tracking-[-.03em]! [word-spacing:.06em] xl:text-[length:calc(min(84px,12.6vw)*var(--fit))]/[1]"
                    style={
                        {
                            '--fit': Math.min(1, LETTERS_ON_LINE / letters),
                        } as CSSProperties
                    }
                >
                    {lines[0]}
                    <br />
                    {lines[1]}
                </Title>
                <p className="mt-4 text-xl/7 sm:text-[22px]/7.5">{intro}</p>
                <div className="mt-7 flex flex-wrap items-center gap-5">
                    <BlockButton
                        size="hero"
                        href={play()}
                        onClick={start}
                        className={cn(
                            'max-sm:w-full',
                            isDone ? 'px-9' : 'px-15',
                        )}
                        iconAfter={<ArrowRight className="size-7" />}
                    >
                        {startLabel}
                    </BlockButton>
                    <BlockButton
                        look="outline"
                        href={player ? show() : join()}
                        className="h-auto min-h-13 px-4.5 py-1 whitespace-normal max-sm:w-full"
                    >
                        {player
                            ? `Naar ${player.familyName}`
                            : 'Ik heb een familiecode'}
                    </BlockButton>
                </div>
                <p className="mt-6.5 text-lg/7 sm:text-xl/7">
                    <b className="block font-extrabold">
                        {player
                            ? `Je speelt mee als ${player.name}.`
                            : 'Gratis te proberen, zonder account.'}
                    </b>
                    {player && 'Met elke puzzel van de dag groeit je toren.'}
                    {!player &&
                        (isDone || isStarted
                            ? 'Je puzzels staan bewaard op dit apparaat.'
                            : 'Je hoeft geen naam of e-mailadres in te vullen.')}
                </p>
            </section>

            <div
                className={cn(
                    'mt-auto flex items-end justify-center pt-10 pb-3 md:justify-between xl:absolute xl:inset-x-[37px] xl:bottom-[37px] xl:p-0',
                    '[--cell-size:min(44px,calc((100vw-64px)/8))] md:[--cell-size:min(44px,calc((100vw-74px)/27.4))]',
                )}
            >
                {[HOUSE, FISH].map((figure) => (
                    <div
                        key={figure.id}
                        style={sizeOnRow(figure)}
                        className="max-md:hidden"
                    >
                        <Figure
                            puzzle={figure}
                            label={`${figure.name}, af`}
                            isFollowing
                            className="size-full"
                        />
                    </div>
                ))}
                <Link
                    href={play()}
                    onClick={start}
                    tabIndex={-1}
                    aria-label={`${capitalize(daily.fullName)} van vandaag`}
                    className="relative block"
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
                        <FallingPieces
                            puzzle={daily}
                            pieces={loose}
                            className="absolute inset-0 transition-[translate] duration-200 group-has-[a[href$='/spelen']:hover]/landing:translate-y-2.5 motion-reduce:transition-none max-xl:hidden"
                        />
                    )}
                </Link>
                <div style={sizeOnRow(ROCKET)} className="max-md:hidden">
                    <Figure
                        puzzle={ROCKET}
                        label="Raket, af"
                        isFollowing
                        className="size-full"
                    />
                </div>
            </div>
        </Screen>
    );
}
