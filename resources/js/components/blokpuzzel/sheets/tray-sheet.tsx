import { ArrowRight, Grab, Hand } from 'lucide-react';
import type { ReactNode } from 'react';
import BlockButton from '@/components/blokpuzzel/block-button';
import Board from '@/components/blokpuzzel/game/board';
import PieceButton, {
    HeldPiece,
} from '@/components/blokpuzzel/game/piece-button';
import { Palette } from '@/components/blokpuzzel/game/tray';
import type { GamePiece } from '@/components/blokpuzzel/game/use-game';
import { PieceSlot } from '@/components/blokpuzzel/piece';
import Screen from '@/components/blokpuzzel/screen';
import { SheetHeading, State } from '@/components/blokpuzzel/sheets/state';
import Title from '@/components/blokpuzzel/title';
import { buildPuzzle, FREE_SHAPES } from '@/lib/blokpuzzel/levels';
import { COLOR_NAMES } from '@/lib/blokpuzzel/palette';
import { rotate, sizeOf } from '@/lib/blokpuzzel/shape';
import type { Cell, Point, Puzzle } from '@/lib/blokpuzzel/types';
import { cn } from '@/lib/utils';

const CAT = buildPuzzle({
    id: 'kat',
    name: 'Kat',
    fullName: 'de kat',
    theme: 'night',
    map: ['A...B', 'AACBB', 'ECCBB', 'ECCDD', '.DDD.'],
    colors: ['pink', 'yellow', 'white', 'orange', 'green'],
    rotations: [1, 1, 3, 2, 0],
    eyes: [
        [1.5, 2.3],
        [3.5, 2.3],
    ],
    mouth: [2.5, 3.2],
});

const [PINK, , WHITE, , GREEN] = CAT.pieces.map(
    ({ cells, color, home }, index): GamePiece => ({
        key: `voorbeeld-${index}`,
        cells,
        color,
        at: home,
    }),
);

const IN_TRAY = CAT.pieces.map(({ cells, color }, index): GamePiece => ({
    key: `los-${index}`,
    cells: rotate(cells, CAT.rotations[index]),
    color,
    at: null,
}));

const ONE: Puzzle = {
    ...CAT,
    rows: 1,
    cols: 1,
    cells: [[0, 0]],
    eyes: [[0.5, 0.46]],
    mouth: null,
};

const oneBlock = (color: GamePiece['color']): GamePiece => ({
    key: `vakje-${color}`,
    cells: [[0, 0]],
    color,
    at: [0, 0],
});

function Placed({
    piece,
    size,
    force,
}: {
    piece: GamePiece;
    size: number;
    force?: string;
}) {
    return (
        <PieceButton
            piece={piece}
            size={size}
            label={`${COLOR_NAMES[piece.color]} blokje`}
            data-force={force}
        />
    );
}

/** A piece in the air, at a point of the board in cells. */
function Held({
    piece,
    size,
    at,
    conflicts,
}: {
    piece: GamePiece;
    size: number;
    at: Point;
    conflicts?: Cell[];
}) {
    const { rows, cols } = sizeOf(piece.cells);

    return (
        <div
            className="absolute z-1"
            style={{
                left: at[0] * size,
                top: at[1] * size,
                width: cols * size,
                height: rows * size,
            }}
        >
            <HeldPiece piece={piece} conflicts={conflicts} />
        </div>
    );
}

function Cursor({
    icon: Icon,
    className,
}: {
    icon: typeof Hand;
    className: string;
}) {
    return (
        <Icon
            aria-hidden="true"
            className={cn(
                'absolute z-2 size-8 fill-white text-dark',
                className,
            )}
        />
    );
}

function BoardState({
    name,
    text,
    children,
    ...board
}: { name: string; text: string; children?: ReactNode } & Pick<
    Parameters<typeof Board>[0],
    'fit' | 'hasFace'
>) {
    return (
        <State isTextFirst name={name} text={text}>
            <div className="m-1 mt-auto pt-7">
                <Board puzzle={CAT} size={52} {...board}>
                    {children}
                </Board>
            </div>
        </State>
    );
}

function Tray({
    name,
    text,
    children,
    className,
}: {
    name: string;
    text: string;
    children: ReactNode;
    className?: string;
}) {
    return (
        <State isTextFirst name={name} text={text}>
            <div
                className={cn(
                    'relative mt-5 flex min-h-47 w-94 flex-wrap content-start items-center gap-7',
                    className,
                )}
            >
                {children}
            </div>
        </State>
    );
}

const loose = (pieces: GamePiece[], size: number, heldIndex?: number) =>
    pieces.map((piece, index) => (
        <PieceButton
            key={piece.key}
            piece={piece}
            size={size}
            isHeld={index === heldIndex}
            label={`${COLOR_NAMES[piece.color]} blokje`}
        />
    ));

export default function TraySheet() {
    const [pink] = IN_TRAY;

    return (
        <Screen
            title="Bak en puzzelstukken"
            className="flex w-[1280px] flex-col gap-16 text-base/5.5 xl:pb-14"
        >
            <header>
                <Title>Bak en puzzelstukken</Title>
                <p className="mt-2 text-lg/6.5">
                    Alles wat een vakje, een stuk en de bak tijdens het spelen
                    kunnen laten zien.
                </p>
            </header>

            <section>
                <SheetHeading>Vakje</SheetHeading>
                <div className="mt-5 grid grid-cols-5 gap-x-8 [&>article>div:last-child]:m-[7px] [&>article>div:last-child]:mt-auto [&>article>div:last-child]:pt-5">
                    <State
                        isTextFirst
                        name="Leeg"
                        text="Hier moet nog een stuk komen."
                    >
                        <div>
                            <Board puzzle={ONE} size={104} />
                        </div>
                    </State>
                    <State
                        isTextFirst
                        name="Past hier"
                        text="Kleurt mee met het stuk erboven."
                    >
                        <div>
                            <Board
                                puzzle={ONE}
                                size={104}
                                fit={{
                                    cells: ONE.cells,
                                    at: [0, 0],
                                    color: 'pink',
                                }}
                            />
                        </div>
                    </State>
                    <State
                        isTextFirst
                        name="Past niet"
                        text="Er ligt al een stuk."
                    >
                        <div>
                            <Board puzzle={ONE} size={104}>
                                <Placed piece={oneBlock('green')} size={104} />
                                <Held
                                    piece={oneBlock('pink')}
                                    size={104}
                                    at={[0.26, -0.14]}
                                    conflicts={ONE.cells}
                                />
                            </Board>
                        </div>
                    </State>
                    <State
                        isTextFirst
                        name="Gevuld"
                        text="Er ligt een stuk in."
                    >
                        <div>
                            <Board puzzle={ONE} size={104}>
                                <Placed piece={oneBlock('pink')} size={104} />
                            </Board>
                        </div>
                    </State>
                    <State
                        isTextFirst
                        name="Puzzel af"
                        text="Het figuur doet zijn ogen open."
                    >
                        <div>
                            <Board puzzle={ONE} size={104} hasFace>
                                <Placed piece={oneBlock('white')} size={104} />
                            </Board>
                        </div>
                    </State>
                </div>
            </section>

            <section>
                <SheetHeading>Los puzzelstuk</SheetHeading>
                <div className="mt-5 grid grid-cols-5 gap-x-8 [&>article>div:last-child]:relative [&>article>div:last-child]:mt-auto [&>article>div:last-child]:h-60.5 [&>article>div:last-child]:pt-7">
                    <State
                        isTextFirst
                        name="In de bak"
                        text="Klaar om te pakken."
                    >
                        <div>{loose([pink], 69)}</div>
                    </State>
                    <State
                        isTextFirst
                        name="Aanwijzen"
                        text="Komt een klein stukje omhoog."
                    >
                        <div>
                            <PieceButton
                                piece={pink}
                                size={69}
                                label="Roze blokje"
                                data-force="over"
                            />
                            <Cursor
                                icon={Hand}
                                className="top-15.5 left-[92px]"
                            />
                        </div>
                    </State>
                    <State
                        isTextFirst
                        name="Gekozen"
                        text="Met de toetsen, met een witte rand."
                    >
                        <div>
                            <PieceButton
                                piece={pink}
                                size={69}
                                label="Roze blokje"
                                data-force="focused"
                            />
                        </div>
                    </State>
                    <State
                        isTextFirst
                        name="Draaien"
                        text="Eén tik is een kwartslag."
                    >
                        <div>
                            <div className="relative ml-[19px] size-[138px]">
                                <PieceSlot cells={pink.cells} />
                                <div className="absolute inset-0 rotate-32">
                                    {loose([pink], 69)}
                                </div>
                            </div>
                        </div>
                    </State>
                    <State
                        isTextFirst
                        name="Gesleept"
                        text="Groeit mee tot de maat van het bord."
                    >
                        <div>
                            <div className="size-[208px]">
                                <HeldPiece piece={pink} />
                            </div>
                            <Cursor icon={Grab} className="top-15.5 left-9" />
                        </div>
                    </State>
                </div>
            </section>

            <section>
                <SheetHeading>Stuk op het bord</SheetHeading>
                <div className="mt-5 grid grid-cols-4 gap-x-8 gap-y-10">
                    <BoardState
                        name="Leeg bord"
                        text="Alle vakjes zijn vrij."
                    />
                    <BoardState
                        name="Past"
                        text="De vakjes kleuren mee. Loslaten mag."
                        fit={{ ...PINK, at: [0, 0] }}
                    >
                        <Held piece={PINK} size={52} at={[0.46, -0.26]} />
                    </BoardState>
                    <BoardState
                        name="Past niet"
                        text="Hangt scheef, met een kruisje op het volle vakje."
                    >
                        <Placed piece={GREEN} size={52} />
                        <Held
                            piece={PINK}
                            size={52}
                            at={[0.18, 0.78]}
                            conflicts={[[1, 0]]}
                        />
                    </BoardState>
                    <BoardState
                        name="Op zijn plek"
                        text="Valt recht in de vakjes en blijft liggen."
                    >
                        <Placed piece={PINK} size={52} />
                    </BoardState>
                    <BoardState
                        name="Gekozen"
                        text="Nog een tik en het stuk gaat terug naar de bak."
                    >
                        <Placed piece={GREEN} size={52} />
                        <Placed piece={PINK} size={52} force="focused" />
                    </BoardState>
                    <BoardState
                        name="Weer opgepakt"
                        text="De vakjes eronder zijn meteen weer vrij."
                    >
                        <Placed piece={GREEN} size={52} />
                        <Placed piece={WHITE} size={52} />
                        <Held piece={PINK} size={52} at={[1.68, -0.3]} />
                    </BoardState>
                    <BoardState
                        name="Hint"
                        text="Legt één stuk goed neer. Het springt even op."
                    >
                        <Placed piece={PINK} size={52} />
                        <Placed piece={GREEN} size={52} />
                        <div className="absolute top-13 left-13 h-39 w-26 scale-120">
                            <Placed
                                piece={{ ...WHITE, at: [0, 0] }}
                                size={52}
                            />
                        </div>
                    </BoardState>
                    <BoardState
                        name="Puzzel af"
                        text="De stukken liggen vast en de kat kijkt je aan."
                        hasFace
                    >
                        {CAT.pieces.map(({ cells, color, home }) => (
                            <Placed
                                key={color}
                                piece={{ key: color, cells, color, at: home }}
                                size={52}
                            />
                        ))}
                    </BoardState>
                </div>
            </section>

            <section>
                <SheetHeading>De bak</SheetHeading>
                <div className="mt-5 grid grid-cols-3 gap-x-8 gap-y-10">
                    <Tray name="Vol" text="Alle stukken liggen klaar.">
                        {loose(IN_TRAY, 40)}
                    </Tray>
                    <Tray
                        name="Stuk eruit"
                        text="Zijn plek blijft open zolang je sleept."
                    >
                        {loose(IN_TRAY, 40, 0)}
                    </Tray>
                    <Tray
                        name="Stuk komt terug"
                        text="Past het niet, dan glijdt het naar zijn open plek."
                    >
                        {loose(IN_TRAY, 40, 0)}
                        <Held piece={pink} size={46} at={[24 / 46, 18 / 46]} />
                    </Tray>
                    <Tray
                        name="Bijna leeg"
                        text="Nog 2 stukken. Ze worden groter als er plek is."
                    >
                        {loose(IN_TRAY.slice(3), 67)}
                    </Tray>
                    <Tray
                        name="Leeg"
                        text="De puzzel is af. De knop komt in de bak."
                    >
                        <BlockButton
                            size="2xl"
                            iconAfter={<ArrowRight className="size-6" />}
                        >
                            Volgende puzzel
                        </BlockButton>
                    </Tray>
                    <Tray
                        name="Vrij bouwen"
                        text="Nooit leeg. Stukken krijgen de gekozen kleur."
                        className="gap-4.5"
                    >
                        <Palette chosen="sky" />
                        {loose(
                            FREE_SHAPES.map(({ cells }, index) => ({
                                key: `vrij-${index}`,
                                cells,
                                color: 'sky',
                                at: null,
                            })),
                            28,
                        )}
                    </Tray>
                </div>
            </section>
        </Screen>
    );
}
