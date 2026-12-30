import { Check, Link } from 'lucide-react';
import BlockButton from '@/components/blokpuzzel/block-button';
import FaceBlock from '@/components/blokpuzzel/face-block';
import { TowersIcon } from '@/components/blokpuzzel/icons';
import RailTile from '@/components/blokpuzzel/rail-tile';
import Screen from '@/components/blokpuzzel/screen';
import Title from '@/components/blokpuzzel/title';
import { cn } from '@/lib/utils';

const COLUMNS = [
    ['Hoofdknop, groot', '60px, in formulieren'],
    ['Hoofdknop', '52px'],
    ['Rustige knop', '52px'],
    ['Tegel in de rail', '96 bij 87px'],
];

type Row = {
    name: string;
    text: string;
    force?: string;
    isBusy?: boolean;
    isDone?: boolean;
    isDisabled?: boolean;
};

const ROWS: Row[] = [
    { name: 'Rust', text: 'Klaar om op te drukken.' },
    {
        name: 'Muis erop',
        text: 'Komt omhoog. De tegel krijgt kleur.',
        force: 'over',
    },
    {
        name: 'Focus',
        text: 'Witte lijn, via het toetsenbord.',
        force: 'focused',
    },
    { name: 'Ingedrukt', text: 'Zakt 4px in zijn rand.', force: 'pressed' },
    { name: 'Bezig', text: 'Blijft ingedrukt tot het klaar is.', isBusy: true },
    {
        name: 'Klaar',
        text: 'Veert terug met een vinkje. De tegel wordt wit: hier ben je.',
        isDone: true,
    },
    {
        name: 'Uitgeschakeld',
        text: 'Ligt plat, zonder rand.',
        isDisabled: true,
    },
];

const grid =
    'grid grid-cols-[minmax(0,1fr)_216px_180px_132px_208px] gap-x-12 text-base/5.5';
const bold = 'block text-lg/6 font-bold';

function StateRow({ name, text, force, isBusy, isDone, isDisabled }: Row) {
    const shared = { 'data-force': force, disabled: isDisabled };
    const check = <Check className="size-5" />;

    return (
        <section className={cn(grid, 'min-h-28 items-center')}>
            <div>
                <b className={bold}>{name}</b>
                {text}
            </div>
            <BlockButton
                {...shared}
                size="lg"
                busy={isBusy && 'Code maken'}
                icon={isDone && check}
            >
                {isDone ? 'Code klaar' : 'Maak familiecode'}
            </BlockButton>
            <BlockButton
                {...shared}
                busy={isBusy && 'Kopiëren'}
                icon={isDone ? check : <Link className="size-5" />}
            >
                {isDone ? 'Gekopieerd' : 'Kopieer link'}
            </BlockButton>
            <BlockButton
                {...shared}
                look="quiet"
                busy={isBusy && 'Delen'}
                icon={isDone && check}
                className="px-0"
            >
                {isDone ? 'Gedeeld' : 'Deel code'}
            </BlockButton>
            <div className="flex gap-4">
                <RailTile
                    {...shared}
                    label="Familie"
                    icon={<TowersIcon className="size-12" />}
                    busy={isBusy}
                    current={isDone ? 'page' : undefined}
                />
                <RailTile
                    {...shared}
                    label="Laura"
                    icon={<FaceBlock color="pink" size="menu" />}
                    busy={isBusy}
                    current={isDone ? 'page' : undefined}
                />
            </div>
        </section>
    );
}

export default function ButtonSheet() {
    return (
        <Screen title="Knoppen" className="w-[1280px]">
            <Title>Knoppen</Title>
            <p className="mt-2">
                Elke knop is een los blokje: je drukt hem in en hij veert terug.
            </p>
            <div className={cn(grid, 'mt-7 mb-4')}>
                {COLUMNS.map(([name, size], index) => (
                    <div
                        key={name}
                        className={cn(index === 0 && 'col-start-2')}
                    >
                        <b className={bold}>{name}</b>
                        {size}
                    </div>
                ))}
            </div>
            {ROWS.map((row) => (
                <StateRow key={row.name} {...row} />
            ))}
        </Screen>
    );
}
