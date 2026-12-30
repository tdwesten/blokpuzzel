import { CircleCheck, Pencil, TextCursor, X } from 'lucide-react';
import type { ReactNode } from 'react';
import BlockButton from '@/components/blokpuzzel/block-button';
import CodeTray, { CodeRow } from '@/components/blokpuzzel/code-tray';
import CodeWord from '@/components/blokpuzzel/code-word';
import type { WordStatus } from '@/components/blokpuzzel/code-word';
import { CheckingIcon } from '@/components/blokpuzzel/icons';
import Screen from '@/components/blokpuzzel/screen';
import { SheetHeading } from '@/components/blokpuzzel/sheets/state';
import TextField from '@/components/blokpuzzel/text-field';
import Title from '@/components/blokpuzzel/title';

const YOUR_NAME = 'Hoe heet jij?';
const FULL = 'Een naam heeft hooguit 20 letters.';

function Example({ name, children }: { name: string; children: ReactNode }) {
    return (
        <article>
            <div className="mb-3.5">
                <SheetHeading>{name}</SheetHeading>
            </div>
            {children}
        </article>
    );
}

const beside = 'size-full rounded-[20px] px-0';

const WORDS: {
    name: string;
    letters: string;
    status: WordStatus;
    cursor?: number;
    beside?: ReactNode;
    error?: string;
    note?: string;
}[] = [
    { name: 'Leeg', letters: '', status: 'idle' },
    { name: 'Aan de beurt', letters: '', status: 'turn' },
    { name: 'Aan het typen', letters: 'Z', status: 'turn' },
    { name: 'Ingevuld', letters: 'ZON', status: 'idle' },
    {
        name: 'Wordt nagekeken',
        letters: 'ZON',
        status: 'checking',
        beside: <CheckingIcon className="size-10" />,
    },
    {
        name: 'Klopt',
        letters: 'ZON',
        status: 'correct',
        beside: <CircleCheck className="size-10 fill-white text-board" />,
    },
    {
        name: 'Fout: klopt niet',
        letters: 'ZON',
        status: 'wrong',
        beside: (
            <BlockButton aria-label="Wijzig het woord zon" className={beside}>
                <Pencil className="size-7 fill-current" />
            </BlockButton>
        ),
    },
    {
        name: 'Wijzigen',
        letters: 'ZON',
        status: 'changing',
        cursor: 0,
        beside: (
            <BlockButton
                look="quiet"
                aria-label="Laat het woord zo"
                className={beside}
            >
                <X className="size-7" />
            </BlockButton>
        ),
    },
    {
        name: 'Fout: geen letter',
        letters: 'Z',
        status: 'notALetter',
        error: 'Een cijfer past hier niet. Tik een letter aan.',
    },
    {
        name: 'Even wachten',
        letters: 'ZON',
        status: 'waiting',
        note: 'Dat was vaak mis. Over een minuut mag je weer.',
    },
];

export default function FieldSheet() {
    return (
        <Screen
            title="Velden"
            className="w-[1408px] xl:px-12 xl:pt-12 xl:pb-16"
        >
            <Title>Tekstveld</Title>
            <p className="mt-2">Voor je naam en de naam van je familie.</p>
            <section
                aria-label="States van het tekstveld"
                className="mt-11 grid grid-cols-[repeat(3,376px)] justify-between gap-y-12"
            >
                <Example name="Leeg">
                    <TextField label={YOUR_NAME} value="" />
                </Example>
                <Example name="Aangewezen">
                    <div className="relative">
                        <TextField
                            label={YOUR_NAME}
                            value=""
                            data-force="over"
                        />
                        <TextCursor
                            className="absolute bottom-3.5 left-[231px] size-6"
                            aria-hidden="true"
                        />
                    </div>
                </Example>
                <Example name="Aan de beurt">
                    <TextField
                        label={YOUR_NAME}
                        value=""
                        data-force="focused"
                    />
                </Example>
                <Example name="Aan het typen">
                    <TextField
                        label={YOUR_NAME}
                        value="Lau"
                        data-force="focused"
                    />
                </Example>
                <Example name="Ingevuld">
                    <TextField label={YOUR_NAME} value="Laura" />
                </Example>
                <Example name="Vol">
                    <TextField
                        label={YOUR_NAME}
                        value="Wilhelmina-Charlotte"
                        maxLength={20}
                        fullHint={FULL}
                        data-force="focused"
                    />
                </Example>
                <Example name="Wordt nagekeken">
                    <TextField
                        label={YOUR_NAME}
                        value="Laura"
                        status="checking"
                        hint="Even kijken of deze naam nog vrij is."
                    />
                </Example>
                <Example name="Klopt">
                    <TextField
                        label={YOUR_NAME}
                        value="Laura"
                        status="correct"
                    />
                </Example>
                <Example name="Fout: naam bestaat al">
                    <TextField
                        label={YOUR_NAME}
                        value="Laura"
                        error="Jullie hebben al een Laura. Zet er een letter achter, zoals Laura J."
                    />
                </Example>
                <Example name="Fout: leeg gelaten">
                    <TextField
                        label={YOUR_NAME}
                        value=""
                        error="Vul je voornaam in, dan kun je verder."
                        data-force="focused"
                    />
                </Example>
                <Example name="Op slot">
                    <TextField
                        label="Hoe heet jullie familie?"
                        value="Familie Jensen"
                        isLocked
                        hint="Deze naam is al gekozen door je familie."
                    />
                </Example>
                <Example name="Uit">
                    <TextField label={YOUR_NAME} value="Laura" disabled />
                </Example>
            </section>

            <Title className="mt-22">Familiecode</Title>
            <p className="mt-2">
                Drie woorden van drie letters. Aan elk blokje zie je hoe het met
                dat woord staat.
            </p>
            <section
                aria-label="States van de familiecode"
                className="mt-11 grid grid-cols-[repeat(2,624px)] justify-between gap-y-12"
            >
                {WORDS.map(({ name, error, note, beside, ...word }) => (
                    <Example key={name} name={name}>
                        <CodeTray error={error}>
                            <CodeRow
                                label={word.letters || 'nog leeg'}
                                beside={beside}
                            >
                                <CodeWord color="mint" {...word} />
                            </CodeRow>
                        </CodeTray>
                        {note && <p className="mt-3 px-6">{note}</p>}
                    </Example>
                ))}
            </section>
        </Screen>
    );
}
