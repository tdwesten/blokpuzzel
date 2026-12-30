import { router, usePage } from '@inertiajs/react';
import { ArrowLeft, Delete, Pencil, X } from 'lucide-react';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import BlockButton from '@/components/blokpuzzel/block-button';
import CodeTray, { CodeRow } from '@/components/blokpuzzel/code-tray';
import CodeWord from '@/components/blokpuzzel/code-word';
import type { WordStatus } from '@/components/blokpuzzel/code-word';
import { CheckingIcon } from '@/components/blokpuzzel/icons';
import Logo from '@/components/blokpuzzel/logo';
import Screen from '@/components/blokpuzzel/screen';
import Title from '@/components/blokpuzzel/title';
import { WORD_COLORS } from '@/lib/blokpuzzel/palette';
import { climb, playSound } from '@/lib/blokpuzzel/sounds';
import type { Point } from '@/lib/blokpuzzel/types';
import { play } from '@/routes';
import { store } from '@/routes/family/join';

const WORDS = [0, 1, 2];
const WORD_LENGTH = 3;
const CODE_LENGTH = WORDS.length * WORD_LENGTH;
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
/** Easily misheard. */
const PAIRS = ['BP', 'DT', 'MN', 'FV'];
/** The wrong words look at each other. */
const WRONG_LOOKS: Point[] = [
    [4, 4],
    [-4, -4],
    [4, -4],
];
const WAIT = 60_000;

type Props = { initialCode: string | null };
type Errors = {
    code?: string;
    wait?: string;
    /** Next to wait: too often today, so a minute does not help. */
    wait_long?: string;
};
/** Changing one word: which one, and which of its letters is next. */
type Editing = { word: number; cursor: number; before: string };

const wordOf = (code: string, word: number) =>
    code.slice(word * WORD_LENGTH, (word + 1) * WORD_LENGTH);

/** The letters of a pasted code or shared link. */
function codeIn(text: string): string | null {
    const letters =
        text.match(/doe-mee\/([a-z]{9})\b/i)?.[1] ?? text.replace(/\s/g, '');

    return /^[a-z]{9}$/i.test(letters) ? letters.toUpperCase() : null;
}

function howMany(code: string): ReactNode {
    const left = WORDS.length - Math.floor(code.length / WORD_LENGTH);

    if (left === 3) {
        return 'Drie woorden van drie letters.';
    }

    return left === 2
        ? 'Nog twee woorden van drie letters.'
        : 'Nog één woord van drie letters.';
}

export default function JoinFamily({ initialCode }: Props) {
    const { errors } = usePage<{ errors: Errors }>().props;
    const [code, setCode] = useState(initialCode ?? '');
    const [answer, setAnswer] = useState<Errors>(initialCode ? errors : {});
    const [editing, setEditing] = useState<Editing | null>(null);
    const [mistake, setMistake] = useState<string>();
    const [isChecking, setIsChecking] = useState(false);
    /** No answer: no internet, or the server could not do it. */
    const [hasFailed, setHasFailed] = useState(false);
    const [mayRetry, setMayRetry] = useState(false);
    const title = useRef<HTMLHeadingElement>(null);

    const isWaiting = Boolean(answer.wait);
    const isWrong = Boolean(answer.code) && !editing;
    const canType = !isChecking && !isWaiting && !isWrong && !hasFailed;

    useEffect(() => {
        if (answer.code || answer.wait || hasFailed) {
            title.current?.focus({ preventScroll: true });
        }

        if (answer.wait && !answer.wait_long) {
            const timer = setTimeout(() => setMayRetry(true), WAIT);

            return () => clearTimeout(timer);
        }
    }, [answer, hasFailed]);

    const fail = () => {
        setHasFailed(true);

        return false as const;
    };

    const check = (code: string) => {
        setCode(code);
        setEditing(null);
        setAnswer({});
        setHasFailed(false);
        setMayRetry(false);
        router.post(
            store(),
            { code },
            {
                preserveState: true,
                preserveScroll: true,
                onStart: () => setIsChecking(true),
                onSuccess: () => playSound('codeRight'),
                onError: (errors) => {
                    playSound('codeWrong');
                    setAnswer(errors);
                },
                onNetworkError: fail,
                onHttpException: fail,
                onFinish: () => setIsChecking(false),
            },
        );
    };

    const startAgain = () => {
        setCode('');
        setAnswer({});
        setHasFailed(false);
        setEditing(null);
        setMistake(undefined);
    };

    const type = (letter: string) => {
        if (!canType) {
            return;
        }

        setMistake(undefined);

        const at = editing
            ? editing.word * WORD_LENGTH + editing.cursor
            : code.length;
        playSound('letter', climb(at + 1, CODE_LENGTH));

        const next = code.slice(0, at) + letter + code.slice(at + 1);

        if (editing && editing.cursor < WORD_LENGTH - 1) {
            setCode(next);
            setEditing({ ...editing, cursor: editing.cursor + 1 });
        } else if (next.length === CODE_LENGTH) {
            check(next);
        } else {
            setCode(next);
        }
    };

    const erase = () => {
        if (!canType) {
            return;
        }

        setMistake(undefined);

        if (editing) {
            setEditing({ ...editing, cursor: Math.max(0, editing.cursor - 1) });
        } else {
            setCode(code.slice(0, -1));
        }
    };

    const keepWord = () => {
        if (editing) {
            setCode(editing.before);
            setEditing(null);
            setMistake(undefined);
        }
    };

    const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
        if (event.ctrlKey || event.metaKey || event.altKey) {
            return;
        }

        if (/^[a-z]$/i.test(event.key)) {
            type(event.key.toUpperCase());
        } else if (event.key === 'Backspace') {
            event.preventDefault();
            erase();
        } else if (event.key === 'Escape') {
            keepWord();
        } else if (canType && event.key.length === 1 && event.key !== ' ') {
            setMistake(
                /\d/.test(event.key)
                    ? 'Een cijfer past hier niet. Tik een letter aan.'
                    : 'Dat past hier niet. Tik een letter aan.',
            );
        }
    });

    const onPaste = useEffectEvent((event: ClipboardEvent) => {
        const pasted = codeIn(event.clipboardData?.getData('text') ?? '');

        if (pasted && canType) {
            check(pasted);
        }
    });

    useEffect(() => {
        const controller = new AbortController();
        const { signal } = controller;

        window.addEventListener('keydown', (event) => onKeyDown(event), {
            signal,
        });
        window.addEventListener('paste', (event) => onPaste(event), { signal });

        return () => controller.abort();
    }, []);

    const turn = Math.floor(code.length / WORD_LENGTH);

    const statusOf = (word: number): WordStatus => {
        if (isWaiting) {
            return 'waiting';
        }

        if (isChecking) {
            return 'checking';
        }

        if (isWrong) {
            return 'wrong';
        }

        if (editing) {
            return editing.word === word ? 'changing' : 'idle';
        }

        if (word === turn) {
            return mistake ? 'notALetter' : 'turn';
        }

        return 'idle';
    };

    const labelOf = (word: number): string => {
        const letters = wordOf(code, word).toLowerCase();
        const isTurn = statusOf(word) === 'turn';

        return `Woord ${word + 1}: ${letters || 'nog leeg'}${isTurn ? ', nu aan de beurt' : ''}`;
    };

    const beside = (word: number): ReactNode => {
        const letters = wordOf(code, word).toLowerCase();

        if (isChecking) {
            return <CheckingIcon className="size-[4em]" />;
        }

        if (isWrong) {
            return (
                <BlockButton
                    aria-label={`Wijzig het woord ${letters}`}
                    className="size-full rounded-[2em] px-0 text-[length:inherit]"
                    onClick={() =>
                        setEditing({ word, cursor: 0, before: code })
                    }
                >
                    <Pencil className="size-[2.8em] fill-current" />
                </BlockButton>
            );
        }

        return editing?.word === word ? (
            <BlockButton
                look="quiet"
                aria-label="Laat het woord zo"
                className="size-full rounded-[2em] px-0 text-[length:inherit]"
                onClick={keepWord}
            >
                <X className="size-[2.8em]" />
            </BlockButton>
        ) : null;
    };

    const [heading, ...explanation] = ((): [string, ...ReactNode[]] => {
        if (isWaiting) {
            return [
                'Even wachten',
                'Vraag intussen de code nog een keer na.',
                !answer.wait_long && 'Dan lukt het straks vast.',
            ];
        }

        if (isWrong) {
            return [
                'Deze code klopt niet',
                'Geeft niks, je verstaat zo een letter verkeerd.',
                'Tik op het potlood om een woord te wijzigen.',
            ];
        }

        if (editing) {
            return [
                'Wijzig het woord',
                'Vul drie letters in.',
                'Daarna kijken we of de code klopt.',
            ];
        }

        if (isChecking) {
            return ['Even kijken', 'We zoeken je familie op.'];
        }

        if (hasFailed) {
            return [
                'Vul de code in',
                'Het lukte niet om de code na te kijken.',
                'Probeer het nog eens.',
            ];
        }

        return [
            'Vul de code in',
            howMany(code),
            'Daarna vragen we: wie ben jij?',
        ];
    })();

    const wipe = (
        <BlockButton
            look="quiet"
            onClick={startAgain}
            icon={<Delete className="size-6" />}
        >
            Wis alle woorden
        </BlockButton>
    );

    return (
        <Screen
            title="Vul de code in"
            className="flex flex-col gap-8 xl:grid xl:grid-cols-[minmax(0,1fr)_440px] xl:gap-x-16"
        >
            <section
                aria-label="Jullie familiecode"
                className="flex min-w-0 flex-col"
            >
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <Logo />
                    <BlockButton
                        look="quiet"
                        href={play()}
                        icon={<ArrowLeft className="size-6" />}
                    >
                        Spelen zonder code
                    </BlockButton>
                </div>
                <div className="mt-8 self-center xl:mt-14">
                    <CodeTray
                        error={mistake}
                        hasBeside={isChecking || isWrong || editing !== null}
                    >
                        {WORDS.map((word) => (
                            <CodeRow
                                key={word}
                                label={labelOf(word)}
                                isTurn={
                                    statusOf(word) === 'turn' ||
                                    editing?.word === word
                                }
                                beside={beside(word)}
                            >
                                <CodeWord
                                    letters={wordOf(code, word)}
                                    color={WORD_COLORS[word]}
                                    status={statusOf(word)}
                                    cursor={editing?.cursor}
                                    wrongLook={WRONG_LOOKS[word]}
                                />
                            </CodeRow>
                        ))}
                    </CodeTray>
                </div>
                {isWaiting ? (
                    <p role="alert" className="mt-6 text-center">
                        {answer.wait}
                    </p>
                ) : (
                    <p className="mt-6 text-center">
                        <b className="font-bold">Waar vind je de code?</b>
                        <br />
                        Iedereen in je familie ziet hem op het familiescherm.
                    </p>
                )}
            </section>

            <section className="flex min-h-0 flex-col">
                <header aria-live="polite">
                    <Title ref={title} tabIndex={-1}>
                        {heading}
                    </Title>
                    <p className="mt-2">
                        {explanation[0]}
                        <br />
                        {explanation[1]}
                    </p>
                </header>

                {hasFailed && (
                    <div className="mt-8 flex flex-wrap gap-3 pb-[5px]">
                        <BlockButton onClick={() => check(code)}>
                            Probeer het nog eens
                        </BlockButton>
                        {wipe}
                    </div>
                )}
                {(isWrong || isWaiting) && (
                    <>
                        <div className="mt-9">
                            <h2 className="mb-3 leading-6 font-bold">
                                Deze letters klinken bijna hetzelfde
                            </h2>
                            <ul className="grid grid-cols-2 gap-3 rounded-[28px] bg-slot p-3">
                                {PAIRS.map(([one, other]) => (
                                    <li
                                        key={one}
                                        className="flex h-22 items-center justify-center gap-3.5 rounded-[18px] bg-cell"
                                    >
                                        <b className="text-[44px]/11 font-extrabold">
                                            {one}
                                        </b>
                                        of
                                        <b className="text-[44px]/11 font-extrabold">
                                            {other}
                                        </b>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div className="mt-auto pt-8 pb-[5px]">
                            {isWrong && (
                                <p className="mb-5">
                                    <b className="font-bold">Lukt het niet?</b>
                                    <br />
                                    Vraag je familie om de link in plaats van de
                                    code.
                                </p>
                            )}
                            <div className="flex flex-wrap gap-3">
                                {isWaiting && mayRetry && (
                                    <BlockButton onClick={() => check(code)}>
                                        Probeer het weer
                                    </BlockButton>
                                )}
                                {isWrong && wipe}
                            </div>
                        </div>
                    </>
                )}
                {!isWrong && !isWaiting && !hasFailed && (
                    <div className="mt-8 pb-[5px] xl:mt-auto">
                        <h2 className="mb-4 leading-6 font-bold">
                            Tik de letters aan, of typ ze
                        </h2>
                        <div className="grid grid-cols-7 gap-x-1.5 gap-y-3 sm:gap-x-2.5 sm:gap-y-[15px] xl:grid-cols-5">
                            {LETTERS.map((letter) => (
                                <BlockButton
                                    key={letter}
                                    look="soft"
                                    size="key"
                                    disabled={isChecking}
                                    onClick={() => type(letter)}
                                >
                                    {letter}
                                </BlockButton>
                            ))}
                            <BlockButton
                                look="quiet"
                                size="key"
                                disabled={isChecking}
                                onClick={erase}
                                aria-label="Wis een letter"
                                icon={<Delete className="size-6" />}
                                className="col-span-2 text-lg/6 font-bold sm:text-lg/6 xl:col-span-4"
                            >
                                <span className="max-xl:hidden">
                                    Wis een letter
                                </span>
                            </BlockButton>
                        </div>
                    </div>
                )}
            </section>
        </Screen>
    );
}
