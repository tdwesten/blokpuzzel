import { ArrowRight, Lightbulb, RefreshCw, Smile } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef } from 'react';
import BlockButton from '@/components/blokpuzzel/block-button';
import Board from '@/components/blokpuzzel/game/board';
import FinishOffer from '@/components/blokpuzzel/game/finish-offer';
import { coversCorner, partyEdge } from '@/components/blokpuzzel/game/party';
import PieceButton, {
    HeldPiece,
} from '@/components/blokpuzzel/game/piece-button';
import Rail from '@/components/blokpuzzel/game/rail';
import SoundButton from '@/components/blokpuzzel/game/sound-button';
import {
    Palette,
    PALETTE_HEIGHT,
    trayCellSize,
} from '@/components/blokpuzzel/game/tray';
import { useDrag } from '@/components/blokpuzzel/game/use-drag';
import { DAILY, useGame } from '@/components/blokpuzzel/game/use-game';
import type { Game } from '@/components/blokpuzzel/game/use-game';
import Logo from '@/components/blokpuzzel/logo';
import ReminderOffer from '@/components/blokpuzzel/reminder-offer';
import Screen from '@/components/blokpuzzel/screen';
import Title from '@/components/blokpuzzel/title';
import { useElementSize } from '@/hooks/use-element-size';
import { useMedia } from '@/hooks/use-media';
import { useNewDay } from '@/hooks/use-new-day';
import { useSyncProgress } from '@/hooks/use-sync-progress';
import { COLOR_NAMES } from '@/lib/blokpuzzel/palette';
import { climb, playSound } from '@/lib/blokpuzzel/sounds';
import { capitalize, countBlocks, dayName } from '@/lib/blokpuzzel/text';
import type { DailyPuzzle, Player } from '@/lib/blokpuzzel/types';
import { cn } from '@/lib/utils';
import { create, show } from '@/routes/family';

const BIGGEST_CELL = 104;
/** On a big screen the sound button next to the logo sticks out over the board. */
const SOUND_BUTTON: [number, number] = [40, 54];
/** Free building has no last block, so its tune starts over. */
const FREE_TUNE = 6;
const BIG_SCREEN = '(orientation: landscape) and (min-height: 560.02px)';

type Props = { puzzle: DailyPuzzle; player: Player | null };

function Heading({ game, date }: { game: Game; date: string }) {
    const { daily, finished, puzzle, pieces, isFree, isWon, level, next } =
        game;
    const isDaily = level === DAILY;
    const left = countBlocks(pieces.filter(({ at }) => !at).length);

    if (isFree) {
        return (
            <>
                Kies een kleur en sleep de blokjes.
                <br />
                Tik om te draaien of weg te halen.
            </>
        );
    }

    if (isWon) {
        return (
            <>
                {capitalize(puzzle.fullName)} is af.
                {isDaily ? (
                    <>
                        <br />
                        Morgen staat er een nieuwe puzzel klaar.
                    </>
                ) : (
                    !next &&
                    (finished.includes(daily.id)
                        ? ' Je hebt alle puzzels gemaakt!'
                        : ' Nu de puzzel van vandaag nog!')
                )}
            </>
        );
    }

    return (
        <>
            {isDaily ? `${dayName(date)}, nog ${left}.` : `Nog ${left}.`}
            <br />
            Sleep naar de juiste plek, tik om te draaien.
        </>
    );
}

export default function Play({ puzzle: dailyPuzzle, player }: Props) {
    const game = useGame(dailyPuzzle, player);
    const { puzzle, daily, pieces, finished, isFree, isWon, isFresh, next } =
        game;
    const isDailyWon = isWon && game.level === DAILY;

    useNewDay(dailyPuzzle.date, ['puzzle', 'player']);
    useSyncProgress(
        player?.id ?? null,
        game.finishedHere,
        player?.finished ?? [],
    );

    const root = useRef<HTMLDivElement>(null);
    const title = useRef<HTMLHeadingElement>(null);
    const field = useRef<HTMLDivElement>(null);
    const [board, boardRef] = useElementSize();
    const [tray, trayRef] = useElementSize();

    const edge = isDailyWon ? partyEdge(board) : 8;
    const isBig = useMedia(BIG_SCREEN);
    const corner: [number, number] = isBig ? SOUND_BUTTON : [0, 0];
    let size = Math.max(
        16,
        Math.floor(
            Math.min(
                (board.width - 2 * edge) / puzzle.cols,
                (board.height - 2 * edge) / puzzle.rows,
                BIGGEST_CELL,
            ),
        ),
    );
    while (size > 16 && coversCorner(puzzle, size, board, corner)) {
        size--;
    }

    const loose = pieces.filter(({ at }) => !at);
    const traySize = trayCellSize(
        loose,
        isFree
            ? { ...tray, height: tray.height - PALETTE_HEIGHT - tray.gap }
            : tray,
        size * 0.78,
    );

    /** What a piece does once it is drawn in its new place. */
    const motion = useRef<((element: HTMLElement) => void) & { key: string }>(
        null,
    );

    const animate = (
        key: string | null,
        frames: (element: HTMLElement) => Keyframe[],
        duration: number,
    ) => {
        if (
            key &&
            !window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
            motion.current = Object.assign(
                (element: HTMLElement) => {
                    element.animate(frames(element), {
                        duration,
                        easing: 'ease-out',
                    });
                },
                { key },
            );
        }
    };

    const elementOf = (key: string) =>
        root.current?.querySelector<HTMLElement>(`[data-piece="${key}"]`);

    useLayoutEffect(() => {
        const move = motion.current;

        if (move) {
            motion.current = null;
            const element = elementOf(move.key);

            if (element) {
                move(element);
            }
        }
    });

    /** The button that was pressed may be gone after a finish or a new puzzle. */
    useEffect(() => {
        if (document.activeElement === document.body) {
            title.current?.focus({ preventScroll: true });
        }
    }, [puzzle.id, isWon]);

    /** Between tray and board a piece gets a new button, so the focus goes along. */
    const keepFocusOn = (key: string | null) => {
        if (key) {
            requestAnimationFrame(() =>
                elementOf(key)?.focus({ preventScroll: true }),
            );
        }
    };

    const tap = (key: string): void => {
        const isTurning = loose.some((piece) => piece.key === key);
        const result = game.tap(key);

        playSound(isTurning ? 'turn' : 'back');

        if (isTurning) {
            animate(key, () => [{ rotate: '-90deg' }, { rotate: '0deg' }], 160);
        }

        keepFocusOn(result);
    };

    useEffect(() => {
        if (isFresh) {
            playSound('win');
        }
    }, [isFresh, puzzle.id]);

    const { drag, ghost, start } = useDrag({
        puzzle,
        pieces,
        size,
        field,
        isLocked: isWon,
        onLift: () => playSound('pickUp'),
        onTap: tap,
        onDrop: (key, { left, top, width, spot, isOverBoard }) => {
            const from = { left, top, width };
            const landed = game.put(key, spot, isOverBoard);
            const lying =
                pieces.filter((piece) => piece.at && piece.key !== key).length +
                1;

            if (spot) {
                playSound(
                    'place',
                    isFree
                        ? climb(lying % FREE_TUNE, FREE_TUNE)
                        : climb(lying, pieces.length),
                );
            } else {
                playSound('back');
            }

            keepFocusOn(landed);
            animate(
                landed,
                (element) => {
                    const to = element.getBoundingClientRect();

                    return [
                        {
                            transformOrigin: '0 0',
                            transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width})`,
                            zIndex: 10,
                        },
                        {
                            transformOrigin: '0 0',
                            transform: 'none',
                            zIndex: 10,
                        },
                    ];
                },
                spot ? 90 : 220,
            );
        },
    });

    const pieceButton = (piece: (typeof pieces)[number], cell: number) => (
        <PieceButton
            key={piece.key}
            piece={piece}
            size={cell}
            label={`${COLOR_NAMES[piece.color]} blokje, ${piece.at ? 'weghalen' : 'draaien'}`}
            isHeld={drag?.piece.key === piece.key}
            isLocked={isWon}
            onPointerDown={(event) => start(event, piece)}
            onKeyTap={() => tap(piece.key)}
        />
    );

    const playOnLabel = () => {
        if (next) {
            return isDailyWon
                ? `Speel door met ${next.fullName}`
                : 'Volgende puzzel';
        }

        return finished.includes(daily.id)
            ? 'Begin weer met het huis'
            : 'Puzzel van vandaag';
    };

    const playOn = (
        <BlockButton
            look={isDailyWon ? 'quiet' : 'primary'}
            size={isDailyWon ? 'lg' : '2xl'}
            onClick={game.playOn}
            className={cn(
                isDailyWon
                    ? 'w-full sideways:h-11'
                    : 'portrait:h-16 portrait:text-[22px]',
            )}
            iconAfter={
                <ArrowRight className={isDailyWon ? 'size-5' : 'size-6'} />
            }
        >
            {playOnLabel()}
        </BlockButton>
    );

    return (
        <Screen
            title={isFree ? 'Vrij bouwen' : `Bouw ${puzzle.fullName}`}
            theme={puzzle.theme}
            className="overflow-hidden overscroll-none p-0 transition-colors duration-400 select-none motion-reduce:transition-none xl:p-0"
        >
            <div
                ref={root}
                className={cn(
                    'grid h-[calc(100dvh-var(--safe-top)-var(--safe-bottom))] grid-cols-[96px_minmax(0,1fr)_376px] grid-rows-[minmax(0,1fr)] gap-x-8 p-8',
                    'portrait:grid-cols-[1fr_auto] portrait:gap-3 portrait:p-4 portrait:pb-5',
                    'sideways:grid-cols-[104px_minmax(0,1fr)_300px] sideways:gap-x-5 sideways:p-4',
                    isDailyWon
                        ? 'portrait:grid-rows-[auto_60px_auto_minmax(0,1fr)_auto]'
                        : 'portrait:grid-rows-[auto_60px_auto_minmax(0,1fr)_27%]',
                )}
            >
                <div className="flex min-h-0 flex-col gap-8 portrait:contents sideways:gap-2">
                    <div className="relative z-1 flex w-max items-center gap-2 portrait:self-center">
                        <div className="sideways:hidden">
                            <Logo isCompact />
                        </div>
                        <SoundButton />
                    </div>
                    <Rail game={game} date={dailyPuzzle.date} />
                </div>

                <section
                    ref={boardRef}
                    aria-label="Speelveld"
                    className="grid min-h-0 min-w-0 place-content-center portrait:col-[1/-1] portrait:row-start-4"
                >
                    <Board
                        ref={field}
                        puzzle={puzzle}
                        size={size}
                        hasFace={isFree ? game.free.eyes : isWon}
                        party={
                            isDailyWon && board.width > 0
                                ? {
                                      aside:
                                          (board.width - puzzle.cols * size) /
                                          2,
                                      above:
                                          (board.height - puzzle.rows * size) /
                                          2,
                                      corner,
                                  }
                                : undefined
                        }
                        isFresh={isFresh}
                        fit={
                            drag?.spot
                                ? {
                                      cells: drag.piece.cells,
                                      at: drag.spot,
                                      color: drag.piece.color,
                                  }
                                : undefined
                        }
                    >
                        {pieces
                            .filter(({ at }) => at)
                            .map((piece) => pieceButton(piece, size))}
                    </Board>
                </section>

                <div className="flex min-h-0 flex-col gap-6 portrait:contents sideways:gap-3">
                    <header
                        aria-live="polite"
                        className="relative z-1 portrait:col-[1/-1] portrait:row-start-3 portrait:text-center"
                    >
                        <Title
                            ref={title}
                            tabIndex={-1}
                            className={cn(
                                'text-5xl/13 xl:text-5xl/13 portrait:text-[32px]/9 sideways:text-[28px]/8',
                                isDailyWon &&
                                    'text-[72px]/18 xl:text-[72px]/18 portrait:text-[40px]/11',
                            )}
                        >
                            {isFree && 'Vrij bouwen'}
                            {!isFree &&
                                (isWon ? 'Gelukt!' : `Bouw ${puzzle.fullName}`)}
                        </Title>
                        <p className="mt-2 min-h-[2lh] portrait:mt-1 portrait:text-base/5.5 sideways:mt-1 sideways:text-sm/5">
                            <Heading game={game} date={dailyPuzzle.date} />
                        </p>
                    </header>

                    {isDailyWon && (
                        <ReminderOffer
                            className={cn(
                                'relative z-1 flex flex-col items-start gap-3 text-base/5.5',
                                // Next to the logo, where the other buttons were.
                                'portrait:col-start-2 portrait:row-start-1 portrait:max-w-56 portrait:justify-center portrait:text-xs/4 portrait:[&>*:nth-child(n+2):not(p)]:hidden portrait:[&>.order-first~button]:hidden',
                                'sideways:gap-2 sideways:text-xs/4',
                            )}
                            buttonClassName="portrait:min-h-11 portrait:px-3 portrait:text-sm/4.5 sideways:min-h-10 sideways:text-sm/4.5"
                        />
                    )}
                    {isDailyWon ? (
                        <FinishOffer player={player} isFresh={isFresh}>
                            {playOn}
                        </FinishOffer>
                    ) : (
                        <>
                            <section
                                ref={trayRef}
                                aria-label="Losse blokjes"
                                className="flex min-h-0 flex-1 flex-wrap content-center items-center gap-7 portrait:col-[1/-1] portrait:row-start-5 portrait:justify-center portrait:gap-4.5 sideways:gap-3.5"
                            >
                                {isFree && (
                                    <Palette
                                        chosen={game.free.color}
                                        onChoose={game.paint}
                                    />
                                )}
                                {isWon
                                    ? playOn
                                    : loose.map((piece) =>
                                          pieceButton(piece, traySize),
                                      )}
                            </section>
                            <div className="flex gap-3 portrait:col-start-2 portrait:row-start-1 portrait:gap-2 sideways:gap-1.5">
                                {isFree && (
                                    <BlockButton
                                        size="game"
                                        aria-pressed={game.free.eyes}
                                        onClick={game.toggleEyes}
                                        icon={<Smile className="size-5" />}
                                        className="aria-pressed:bg-dark aria-pressed:text-white"
                                    >
                                        Ogen
                                    </BlockButton>
                                )}
                                {!isFree && !isWon && (
                                    <BlockButton
                                        size="game"
                                        onClick={() => {
                                            playSound('hint');
                                            animate(
                                                game.hint(),
                                                () => [
                                                    { scale: 1.25, zIndex: 10 },
                                                    { scale: 1, zIndex: 10 },
                                                ],
                                                260,
                                            );
                                        }}
                                        icon={
                                            <Lightbulb className="size-5 fill-current" />
                                        }
                                    >
                                        Hint
                                    </BlockButton>
                                )}
                                <BlockButton
                                    size="game"
                                    onClick={() => {
                                        playSound('restart');
                                        game.reset();
                                    }}
                                    icon={<RefreshCw className="size-5" />}
                                >
                                    {isFree && game.free.cleared
                                        ? 'Zet terug'
                                        : 'Opnieuw'}
                                </BlockButton>
                                {!isWon && (
                                    <BlockButton
                                        look="quiet"
                                        size="game"
                                        href={player ? show() : create()}
                                        className="px-4 portrait:hidden sideways:px-3"
                                    >
                                        Familie
                                    </BlockButton>
                                )}
                            </div>
                        </>
                    )}
                </div>
            </div>
            {drag && (
                <div
                    ref={ghost}
                    className="pointer-events-none fixed top-0 left-0 z-10 origin-top-left"
                    style={{
                        width: drag.width,
                        height: drag.height,
                        transform: `translate(${drag.left}px, ${drag.top}px)`,
                    }}
                >
                    <HeldPiece piece={drag.piece} conflicts={drag.conflicts} />
                </div>
            )}
        </Screen>
    );
}
