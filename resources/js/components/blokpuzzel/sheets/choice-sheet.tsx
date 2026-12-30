import { MousePointer2 } from 'lucide-react';
import type { ReactNode } from 'react';
import ColorChoice, { TakenColor } from '@/components/blokpuzzel/color-choice';
import FaceBlock from '@/components/blokpuzzel/face-block';
import { BoardShape, Drawing } from '@/components/blokpuzzel/figure';
import { HouseBlock } from '@/components/blokpuzzel/house';
import type { HousePlace } from '@/components/blokpuzzel/house';
import { Crown } from '@/components/blokpuzzel/icons';
import Name from '@/components/blokpuzzel/name';
import RailTile from '@/components/blokpuzzel/rail-tile';
import Screen from '@/components/blokpuzzel/screen';
import { SheetHeading, State } from '@/components/blokpuzzel/sheets/state';
import Title from '@/components/blokpuzzel/title';
import Tower from '@/components/blokpuzzel/tower';
import type { BlockColor, Cell } from '@/lib/blokpuzzel/types';
import { cn } from '@/lib/utils';

const LONG_NAME = 'Wilhelmina-Charlotte';

const SQUARE: Cell[] = [
    [0, 0],
    [0, 1],
    [1, 0],
    [1, 1],
];

const NARROW: HousePlace = {
    cells: [
        [0, 0],
        [0, 1],
        [1, 1],
    ],
    face: [0, 0],
    name: { x: 150, y: 150, width: 84 },
    look: [5, 8],
};

const LAUGHING: HousePlace = { ...NARROW, mouth: 'open' };

const WIDE: HousePlace = {
    ...NARROW,
    cells: SQUARE,
    name: { x: 100, y: 150, width: 170 },
};

const FLOATING: HousePlace = {
    cells: [
        [0, 0],
        [1, 0],
        [1, 1],
    ],
    face: [0, 100],
    name: { x: 50, y: 56, width: 84 },
    look: [-9, 2],
};

function Section({
    title,
    text,
    children,
}: {
    title: string;
    text: string;
    children: ReactNode;
}) {
    return (
        <section>
            <SheetHeading>{title}</SheetHeading>
            <p className="mt-1">{text}</p>
            {children}
        </section>
    );
}

function Row({
    className,
    children,
}: {
    className?: string;
    children: ReactNode;
}) {
    return (
        <div className={cn('mt-6 grid grid-cols-6 gap-5', className)}>
            {children}
        </div>
    );
}

function Pointer({ isInside = false }: { isInside?: boolean }) {
    return (
        <MousePointer2
            aria-hidden="true"
            className={cn(
                'absolute -right-3.5 -bottom-3 z-2 size-[30px] fill-white text-dark',
                isInside && 'right-1.5 bottom-0',
            )}
        />
    );
}

const isPointedAt = (force?: string) => force === 'over' || force === 'pressed';

function SquareChoice({
    force,
    isChosen = false,
}: {
    force?: string;
    isChosen?: boolean;
}) {
    return (
        <div className="relative w-16.5 pb-[5px]">
            <ColorChoice
                look="square"
                color="pink"
                name={`square ${force} ${isChosen}`}
                isChosen={isChosen}
                data-force={force}
            />
            {isPointedAt(force) && <Pointer />}
        </div>
    );
}

function InTray({ children }: { children: ReactNode }) {
    return (
        <div className="relative h-26.5 w-46.5 rounded-[28px] bg-slot p-3.5">
            {children}
        </div>
    );
}

function WideChoice({
    force,
    isChosen = false,
}: {
    force?: string;
    isChosen?: boolean;
}) {
    return (
        <InTray>
            <ColorChoice
                look="wide"
                color="sky"
                name={`wide ${force} ${isChosen}`}
                isChosen={isChosen}
                data-force={force}
            />
            {isPointedAt(force) && <Pointer isInside />}
        </InTray>
    );
}

function TwoDays(props: Omit<Parameters<typeof Tower>[0], 'height'>) {
    return (
        <div className="flex h-47 w-max items-end">
            <Tower height={2} {...props} />
        </div>
    );
}

function Score({
    color,
    count,
    name,
}: {
    color: BlockColor;
    count: number;
    name: string;
}) {
    return (
        <div className="flex w-25 flex-col items-center">
            <div className="flex items-center gap-2.5">
                <FaceBlock color={color} />
                <span className="text-[40px]/11 font-extrabold">{count}</span>
            </div>
            <Name
                width={132}
                className="-mx-4 mt-2 pt-0.5 text-center leading-5 font-bold"
            >
                {name}
            </Name>
        </div>
    );
}

function You({
    color = 'white',
    name = 'Oma Joan',
    force,
}: {
    color?: BlockColor;
    name?: string;
    force?: string;
}) {
    return (
        <div className="relative w-max">
            <RailTile
                label={
                    <Name width={92} sizes={[14, 12]}>
                        {name}
                    </Name>
                }
                icon={<FaceBlock color={color} size="menu" />}
                className="px-0.5"
                data-force={force}
            />
            {isPointedAt(force) && <Pointer />}
        </div>
    );
}

/** Four places of the house, with somebody in it. */
function InHouse({
    place,
    name = 'Luuk',
    color = 'yellow',
    force,
    isFloating,
}: {
    place?: HousePlace;
    name?: string;
    color?: BlockColor;
    force?: string;
    isFloating?: boolean;
}) {
    return (
        <div className="relative size-46.5">
            <div className="absolute inset-[3.27%]">
                <Drawing puzzle={{ rows: 2, cols: 2 }} className="size-full">
                    <BoardShape cells={SQUARE} />
                </Drawing>
                {place && (
                    <HouseBlock
                        place={place}
                        color={color}
                        name={name}
                        label={name}
                        viewBox="0 0 200 200"
                        isFloating={isFloating}
                        onClick={isFloating ? undefined : () => {}}
                        data-force={force}
                    />
                )}
            </div>
            {isPointedAt(force) && <Pointer isInside />}
        </div>
    );
}

export default function ChoiceSheet() {
    return (
        <Screen
            title="Keuzeblokjes"
            className="flex w-[1280px] flex-col gap-14 xl:pb-12"
        >
            <header>
                <Title>Keuzeblokjes</Title>
                <p className="mt-2">
                    De blokjes waarmee je kiest, en waaraan je ziet wie er is.
                    Met al hun states.
                </p>
            </header>

            <Section
                title="Kies je blokje"
                text="Als je een familie begint. Je bent de eerste, dus elke kleur is nog vrij."
            >
                <Row>
                    <State name="Vrij" text="Wacht tot je kiest">
                        <SquareChoice />
                    </State>
                    <State name="Aangewezen" text="Springt iets omhoog">
                        <SquareChoice force="over" />
                    </State>
                    <State name="Ingedrukt" text="Zakt op zijn plek">
                        <SquareChoice force="pressed" />
                    </State>
                    <State name="Gekozen" text="Dikke witte rand">
                        <SquareChoice isChosen />
                    </State>
                    <State name="Toetsfocus" text="Dunne rand, met Tab">
                        <SquareChoice force="focused" />
                    </State>
                </Row>
            </Section>

            <Section
                title="Kies een vrije kleur"
                text="Als je nieuw bent in een familie. Alleen het blokje dat je kiest, lacht."
            >
                <Row>
                    <State name="Vrij" text="Kijkt, maar lacht nog niet">
                        <WideChoice />
                    </State>
                    <State name="Aangewezen" text="Springt iets omhoog">
                        <WideChoice force="over" />
                    </State>
                    <State name="Ingedrukt" text="Zakt in het bakje">
                        <WideChoice force="pressed" />
                    </State>
                    <State name="Gekozen" text="Lacht, met dikke witte rand">
                        <WideChoice isChosen />
                    </State>
                    <State name="Toetsfocus" text="Dunne rand, met Tab">
                        <WideChoice force="focused" />
                    </State>
                    <State
                        name="Al bezet"
                        text="Lars heeft oranje al, dus niet te kiezen"
                    >
                        <InTray>
                            <TakenColor
                                card={{ id: 1, name: 'Lars', color: 'orange' }}
                            />
                        </InTray>
                    </State>
                </Row>
            </Section>

            <Section
                title="Dagen van de week"
                text="Elke puzzel van de dag is een blokje in je toren."
            >
                <Row>
                    <State name="Nog leeg" text="Deze dag komt nog">
                        <TwoDays color="pink" days={['di']} />
                    </State>
                    <State
                        name="Nog niet gespeeld"
                        text="Vandaag, alleen in je eigen toren"
                    >
                        <TwoDays color="white" days={['di']} waitingFor="wo" />
                    </State>
                    <State
                        name="Net gebouwd"
                        text="Valt op zijn plek als je puzzel af is"
                    >
                        <TwoDays
                            color="white"
                            days={['di', 'wo']}
                            isLastHovering
                        />
                    </State>
                    <State name="Gebouwd" text="In de kleur van de speler">
                        <TwoDays color="white" days={['di', 'wo']} />
                    </State>
                    <State
                        name="Dag gemist"
                        text="Geen blokje voor do, de toren blijft lager"
                    >
                        <TwoDays color="white" days={['wo', 'vr']} />
                    </State>
                    <State name="Hoogste toren" text="Zondag, met een kroon">
                        <TwoDays color="yellow" days={['za', 'zo']} hasCrown />
                    </State>
                </Row>
            </Section>

            <Section
                title="Blokgezichten"
                text="Zo zie je wie er is, en hoe het gaat."
            >
                <Row className="[&>article>div:last-child]:flex [&>article>div:last-child]:h-26 [&>article>div:last-child]:items-end">
                    <State
                        name="Speelt mee"
                        text="Met het aantal blokjes van deze week"
                    >
                        <div>
                            <Score color="pink" count={4} name="Laura" />
                        </div>
                    </State>
                    <State
                        name="Nog niet gespeeld"
                        text="Staat er al bij, op 0"
                    >
                        <div>
                            <Score color="green" count={0} name="Opa Tom" />
                        </div>
                    </State>
                    <State name="Dit ben jij" text="Links onderin het menu">
                        <div>
                            <You />
                        </div>
                    </State>
                    <State
                        name="Jij, aangewezen"
                        text="Klik om van speler te wisselen"
                    >
                        <div>
                            <You force="over" />
                        </div>
                    </State>
                    <State name="Juicht mee" text="Kijkt omhoog naar wie wint">
                        <div>
                            <FaceBlock
                                color="orange"
                                size="cheering"
                                mouth="cheer"
                                look={[3, -6]}
                            />
                        </div>
                    </State>
                    <State
                        name="Wint de week"
                        text="Lacht voluit, met een kroon"
                    >
                        <div>
                            <div className="flex flex-col items-center">
                                <Crown className="relative z-1 mb-[-3px] h-[78px] w-25" />
                                <FaceBlock
                                    color="yellow"
                                    size="winner"
                                    mouth="open"
                                />
                            </div>
                        </div>
                    </State>
                </Row>
            </Section>

            <Section
                title="Wie ben jij?"
                text="Tik op je eigen blokje in het huis van je familie."
            >
                <Row>
                    <State name="In rust" text="Gezicht en naam op één blokje">
                        <InHouse place={LAUGHING} />
                    </State>
                    <State name="Aangewezen" text="Springt iets omhoog">
                        <InHouse place={LAUGHING} force="over" />
                    </State>
                    <State name="Ingedrukt" text="Daarna ga je meteen verder">
                        <InHouse place={LAUGHING} force="pressed" />
                    </State>
                    <State name="Toetsfocus" text="Dunne rand om de hele vorm">
                        <InHouse place={LAUGHING} force="focused" />
                    </State>
                    <State
                        name="Nieuw erbij"
                        text="Zweeft boven de plek tot je meedoet"
                    >
                        <InHouse
                            place={FLOATING}
                            name="Oma Joan"
                            color="white"
                            isFloating
                        />
                    </State>
                    <State name="Vrije plek" text="Voor wie nog komt">
                        <InHouse />
                    </State>
                </Row>
            </Section>

            <Section
                title="Lange namen"
                text="Een naam breekt op een spatie of streepje. Past dat niet, dan wordt hij kleiner. We kappen nooit af, en 20 letters is het langst."
            >
                <Row className="[&>article>div:last-child]:h-28">
                    <State name="Onder de toren" text="Past op één regel">
                        <div>
                            <Score color="yellow" count={6} name="Maria Anna" />
                        </div>
                    </State>
                    <State
                        name="Toren, 20 letters"
                        text="Twee regels, de toren blijft staan"
                    >
                        <div>
                            <Score color="sky" count={5} name={LONG_NAME} />
                        </div>
                    </State>
                    <State name="In het menu" text="Past op één regel">
                        <div>
                            <You color="yellow" name="Maria Anna" />
                        </div>
                    </State>
                    <State
                        name="Menu, 20 letters"
                        text="De tegel wordt een regel hoger"
                    >
                        <div>
                            <You color="sky" name={LONG_NAME} />
                        </div>
                    </State>
                    <State name="Al bezet" text="Twee regels naast het gezicht">
                        <div>
                            <InTray>
                                <TakenColor
                                    card={{
                                        id: 1,
                                        name: 'Maria Anna',
                                        color: 'yellow',
                                    }}
                                />
                            </InTray>
                        </div>
                    </State>
                    <State
                        name="Al bezet, 20 letters"
                        text="Twee regels, kleinere letters"
                    >
                        <div>
                            <InTray>
                                <TakenColor
                                    card={{
                                        id: 1,
                                        name: LONG_NAME,
                                        color: 'sky',
                                    }}
                                />
                            </InTray>
                        </div>
                    </State>
                </Row>
                <Row className="mt-8">
                    <State
                        name="Smal blokje"
                        text="Elk woord op een eigen regel"
                    >
                        <InHouse place={NARROW} name="Maria Anna" />
                    </State>
                    <State
                        name="Smal, één woord"
                        text="Kleiner, want er is niets om op te breken"
                    >
                        <InHouse
                            place={NARROW}
                            name="Constantijn"
                            color="orange"
                        />
                    </State>
                    <State
                        name="Smal, 20 letters"
                        text="Eerst breken, dan pas kleiner"
                    >
                        <InHouse place={NARROW} name={LONG_NAME} color="sky" />
                    </State>
                    <State name="Breed blokje" text="Past op één regel">
                        <InHouse place={WIDE} name="Maria Anna" />
                    </State>
                    <State
                        name="Breed, 20 letters"
                        text="Twee regels, gewone letters"
                    >
                        <InHouse place={WIDE} name={LONG_NAME} color="sky" />
                    </State>
                </Row>
            </Section>
        </Screen>
    );
}
