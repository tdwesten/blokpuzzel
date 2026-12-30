import { ArrowRight } from 'lucide-react';
import type { ReactNode } from 'react';
import BlockButton from '@/components/blokpuzzel/block-button';
import Flag from '@/components/blokpuzzel/flag';
import { SoundIcon } from '@/components/blokpuzzel/game/sound-button';
import {
    flagButton,
    LanguageName,
    languageRow,
} from '@/components/blokpuzzel/language-button';
import Screen from '@/components/blokpuzzel/screen';
import { SheetHeading } from '@/components/blokpuzzel/sheets/state';
import Title from '@/components/blokpuzzel/title';
import { LANGUAGES } from '@/lib/blokpuzzel/language';
import type { Locale } from '@/lib/blokpuzzel/language';
import { cn } from '@/lib/utils';

const LOCALES = Object.keys(LANGUAGES) as Locale[];

const STATES = [
    { name: 'Rust', text: ['Klaar om op te drukken.'] },
    {
        name: 'Muis erop',
        text: ['De knop komt omhoog.', 'In de rij springt de vlag op.'],
        force: 'over',
    },
    {
        name: 'Focus',
        text: ['Witte lijn, via het toetsenbord.'],
        force: 'focused',
    },
    {
        name: 'Ingedrukt',
        text: ['De knop zakt 4px in zijn rand.', 'De rij wordt donkerder.'],
        force: 'pressed',
    },
    {
        name: 'Gekozen',
        text: [
            'Witte knop: de keuze staat open.',
            'Witte rij met vinkje: de taal van nu.',
        ],
        isChosen: true,
    },
];

/** The texts of the start buttons, all five next to each other. */
const BUTTONS: Record<Locale, [string, string, string, string]> = {
    nl: ['Start', 'Ik heb een familiecode', 'Ga verder', 'Volgende puzzel'],
    en: ['Start', 'I have a family code', 'Keep going', 'Next puzzle'],
    fr: ['Commencer', 'J’ai un code famille', 'Continuer', 'Puzzle suivant'],
    es: ['Empezar', 'Tengo un código familiar', 'Seguir', 'Siguiente puzle'],
    de: [
        'Los geht’s',
        'Ich habe einen Familiencode',
        'Weiterspielen',
        'Nächstes Puzzle',
    ],
};

const stateGrid =
    'grid grid-cols-[minmax(0,1fr)_132px_300px_132px_132px] gap-x-12';

function Note({ name, children }: { name: string; children: ReactNode }) {
    return (
        <div className="text-base/5.5 text-balance">
            <b className="block text-lg/6 font-bold">{name}</b>
            {children}
        </div>
    );
}

function FlagButton({
    locale,
    isOpen = false,
    force,
}: {
    locale: Locale;
    isOpen?: boolean;
    force?: string;
}) {
    return (
        <BlockButton
            look="quiet"
            size="round"
            data-force={force}
            aria-expanded={isOpen}
            aria-label={LANGUAGES[locale]}
            className={flagButton}
            icon={<Flag locale={locale} className="size-7" />}
        />
    );
}

function StartButton({
    isLong = false,
    children,
}: {
    /** A long text gets less room at its sides. */
    isLong?: boolean;
    children: string;
}) {
    return (
        <BlockButton
            size="hero"
            className={isLong ? 'px-9' : 'px-15'}
            iconAfter={<ArrowRight className="size-7" />}
        >
            {children}
        </BlockButton>
    );
}

function LanguageOf({ locale }: { locale: Locale }) {
    return (
        <div className="flex items-center gap-3.5 font-bold" lang={locale}>
            <Flag locale={locale} className="size-10" />
            {LANGUAGES[locale]}
        </div>
    );
}

export default function LanguageSheet() {
    return (
        <Screen title="Taalkeuze" className="w-[1280px] pb-14 xl:pb-14">
            <Title>Taalkeuze</Title>
            <p className="mt-2">
                Het vlaggetje laat zien welke taal aanstaat. Druk erop en je
                kiest een andere.
            </p>
            <div className={cn(stateGrid, 'mt-7 mb-2 items-end')}>
                <span />
                <Note name="Vlagknop">48px, rond</Note>
                <Note name="Rij in de keuze">52px hoog, in het paneel</Note>
                <Note name="Geluid aan">48px, rond</Note>
                <Note name="Geluid uit">48px, rond</Note>
            </div>
            {STATES.map(({ name, text, force, isChosen = false }) => (
                <section
                    key={name}
                    className={cn(stateGrid, 'min-h-27 items-center')}
                >
                    <Note name={name}>
                        {text[0]}
                        <br />
                        {text[1]}
                    </Note>
                    <FlagButton locale="nl" isOpen={isChosen} force={force} />
                    <div className="rounded-[22px] bg-slot p-2">
                        <button
                            type="button"
                            role="menuitemradio"
                            aria-checked={isChosen}
                            data-force={force}
                            className={languageRow}
                        >
                            <LanguageName
                                locale={isChosen ? 'nl' : 'en'}
                                isChosen={isChosen}
                            />
                        </button>
                    </div>
                    {isChosen ? (
                        <p className="col-span-2 text-base/5.5 text-balance">
                            Heeft geluid niet: het icoon zegt al of het aan of
                            uit staat.
                        </p>
                    ) : (
                        [true, false].map((isOn) => (
                            <BlockButton
                                key={String(isOn)}
                                look="quiet"
                                size="round"
                                data-force={force}
                                aria-label={isOn ? 'Geluid aan' : 'Geluid uit'}
                                icon={<SoundIcon isOn={isOn} />}
                            />
                        ))
                    )}
                </section>
            ))}

            <section className="mt-10">
                <SheetHeading>Vijf vlaggen</SheetHeading>
                <p className="mt-2">
                    Eén tekening per taal, op elke maat dezelfde.
                </p>
                <div className="mt-7 grid grid-cols-[252px_repeat(5,minmax(0,1fr))] items-center gap-x-6 gap-y-7">
                    <span />
                    {LOCALES.map((locale) => (
                        <b
                            key={locale}
                            lang={locale}
                            className="text-lg/6 font-bold"
                        >
                            {LANGUAGES[locale]}
                        </b>
                    ))}
                    <Note name="28px">In de vlagknop, dicht en open.</Note>
                    {LOCALES.map((locale) => (
                        <div key={locale} className="flex gap-3">
                            <FlagButton locale={locale} />
                            <FlagButton locale={locale} isOpen />
                        </div>
                    ))}
                    <Note name="40px">In de keuze, gewoon en gekozen.</Note>
                    {LOCALES.map((locale) => (
                        <div key={locale} className="flex gap-3">
                            {['bg-slot', 'bg-white'].map((background) => (
                                <span
                                    key={background}
                                    className={cn(
                                        'grid h-13 w-16 place-items-center rounded-[14px]',
                                        background,
                                    )}
                                >
                                    <Flag locale={locale} className="size-10" />
                                </span>
                            ))}
                        </div>
                    ))}
                </div>
            </section>

            <section className="mt-14">
                <SheetHeading>Knoppen in vijf talen</SheetHeading>
                <p className="mt-2">
                    De knop groeit mee met de tekst. De ruimte links en rechts
                    blijft gelijk en de tekst blijft op één regel.
                </p>
                <div className="mt-7 grid grid-cols-[252px_minmax(0,1fr)] items-center gap-6">
                    <span />
                    <Note name="Eerste bezoek">
                        De twee knoppen naast elkaar, zoals op de
                        landingspagina.
                    </Note>
                    {LOCALES.map((locale) => (
                        <div key={locale} className="contents">
                            <LanguageOf locale={locale} />
                            <div
                                lang={locale}
                                className="flex items-center gap-5"
                            >
                                <StartButton>{BUTTONS[locale][0]}</StartButton>
                                <BlockButton look="outline" className="px-4.5">
                                    {BUTTONS[locale][1]}
                                </BlockButton>
                            </div>
                        </div>
                    ))}
                </div>
                <div className="mt-12 grid grid-cols-[252px_400px_minmax(0,1fr)] items-center gap-6">
                    <span />
                    <Note name="Puzzel bezig">Er liggen al blokjes.</Note>
                    <Note name="Puzzel af">De knop opent de volgende.</Note>
                    {LOCALES.map((locale) => (
                        <div key={locale} className="contents">
                            <LanguageOf locale={locale} />
                            <div lang={locale}>
                                <StartButton>{BUTTONS[locale][2]}</StartButton>
                            </div>
                            <div lang={locale}>
                                <StartButton isLong>
                                    {BUTTONS[locale][3]}
                                </StartButton>
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        </Screen>
    );
}
