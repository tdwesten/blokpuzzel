import { useForm, usePoll } from '@inertiajs/react';
import { ArrowRight, Check, Link } from 'lucide-react';
import { useEffect, useState } from 'react';
import BlockButton from '@/components/blokpuzzel/block-button';
import Brand from '@/components/blokpuzzel/brand';
import { FamilyCode } from '@/components/blokpuzzel/code-word';
import ConnectionLost from '@/components/blokpuzzel/connection-lost';
import House, { HOUSE_PLACES, HouseGuest } from '@/components/blokpuzzel/house';
import Screen from '@/components/blokpuzzel/screen';
import TextField from '@/components/blokpuzzel/text-field';
import Title from '@/components/blokpuzzel/title';
import { useClipboard } from '@/hooks/use-clipboard';
import { useConnection } from '@/hooks/use-connection';
import { t } from '@/lib/blokpuzzel/language';
import { playSound } from '@/lib/blokpuzzel/sounds';
import { listNames } from '@/lib/blokpuzzel/text';
import type { Card } from '@/lib/blokpuzzel/types';
import { show } from '@/routes/family';
import { add } from '@/routes/family/players';

const POLL_EVERY = 4000;
const SHOW_COPIED = 2500;

type Props = {
    family: { name: string; code: string[] };
    members: Card[];
    player: Card;
    /** Who was added on this device. */
    playersHere: number[];
    link: string;
    maxPlayers: number;
};

function CopyLink({ link }: { link: string }) {
    const [, copy] = useClipboard();
    const [result, setResult] = useState<'copied' | 'failed'>();

    useEffect(() => {
        if (result === 'copied') {
            const timer = setTimeout(() => setResult(undefined), SHOW_COPIED);

            return () => clearTimeout(timer);
        }
    }, [result]);

    return (
        <>
            <BlockButton
                onClick={() =>
                    void copy(link).then((isCopied) =>
                        setResult(isCopied ? 'copied' : 'failed'),
                    )
                }
                icon={
                    result === 'copied' ? (
                        <Check className="size-6" />
                    ) : (
                        <Link className="size-6" />
                    )
                }
            >
                <span role="status">
                    {result === 'copied' ? t.code.copied : t.code.copy}
                </span>
            </BlockButton>
            {result === 'failed' && (
                <p role="alert" className="order-1 text-base/5.5 sm:col-span-2">
                    {t.code.copyFailed}{' '}
                    <span className="break-all select-all">{link}</span>
                </p>
            )}
        </>
    );
}

export default function ShareCode({
    family,
    members,
    player,
    playersHere,
    link,
    maxPlayers,
}: Props) {
    const [known] = useState(() => members.map(({ id }) => id));
    const { data, setData, errors, clearErrors, processing, submit, reset } =
        useForm({ name: '' });
    const { problem, watch } = useConnection();
    const isFull = members.length >= maxPlayers;
    const newcomers = members.filter(({ id }) => !known.includes(id));

    useEffect(() => {
        if (newcomers.length > 0) {
            playSound('land');
        }
    }, [newcomers.length]);

    usePoll(POLL_EVERY, { only: ['members', 'playersHere'] });

    const noteFor = ({ id }: Card) => {
        if (id === player.id) {
            return t.code.you;
        }

        return playersHere.includes(id) ? t.code.playsHere : undefined;
    };

    return (
        <Screen
            title={t.code.title}
            className="flex flex-col gap-8 xl:relative xl:grid xl:grid-cols-[minmax(0,1fr)_440px] xl:gap-x-16"
        >
            <div className="xl:absolute xl:top-8 xl:left-8">
                <Brand />
            </div>
            <section
                aria-label={t.code.members}
                className="flex min-w-0 flex-col items-center justify-center gap-7 max-xl:order-1"
            >
                <House taken={members.length} className="max-w-[624px]">
                    {members.map((member, index) => (
                        <HouseGuest
                            key={member.id}
                            place={HOUSE_PLACES[index]}
                            color={member.color}
                            name={member.name}
                            note={noteFor(member)}
                            isDropping={newcomers.includes(member)}
                        />
                    ))}
                </House>
                <p className="text-center">
                    {isFull ? t.code.full : t.code.fallsIn}
                </p>
                <p role="status" className="sr-only">
                    {newcomers.length > 0 &&
                        t.code.joined(listNames(newcomers), newcomers.length)}
                </p>
            </section>

            <section className="flex min-h-0 flex-col">
                <header>
                    <Title>{t.code.title}</Title>
                    <p className="mt-2">
                        {isFull ? t.code.otherDevice : t.code.passOn}
                    </p>
                </header>
                <div className="mt-7">
                    <FamilyCode words={family.code} size="large" />
                </div>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    <CopyLink link={link} />
                    <BlockButton
                        look="soft"
                        href={`https://wa.me/?text=${encodeURIComponent(t.code.message(link))}`}
                        className="px-2"
                    >
                        {t.code.whatsApp}
                    </BlockButton>
                </div>
                <p className="mt-5 text-base/5.5">{t.code.privacy}</p>
                {!isFull && (
                    <form
                        className="mt-7"
                        noValidate
                        onSubmit={(event) => {
                            event.preventDefault();
                            submit(add(), {
                                ...watch,
                                preserveScroll: true,
                                preserveState: true,
                                onSuccess: () => reset(),
                            });
                        }}
                    >
                        <TextField
                            look="card"
                            label={t.code.addHere}
                            placeholder={t.code.firstName}
                            name="name"
                            maxLength={20}
                            fullHint={t.code.nameFull}
                            value={data.name}
                            onValueChange={(name) => {
                                setData('name', name);
                                clearErrors('name');
                            }}
                            error={errors.name}
                            after={
                                <BlockButton
                                    type="submit"
                                    look="soft"
                                    size="sm"
                                    busy={processing}
                                    className="w-30 flex-none px-2 sm:w-34"
                                >
                                    {t.code.add}
                                </BlockButton>
                            }
                        />
                        {problem && (
                            <ConnectionLost
                                problem={problem}
                                className="mt-3"
                            />
                        )}
                    </form>
                )}
                <footer className="mt-auto pt-8 pb-[5px]">
                    <p className="mb-4 text-base/5.5">{t.code.always}</p>
                    <BlockButton
                        look="soft"
                        size="xl"
                        href={show()}
                        className="h-auto min-h-16 max-w-full py-1 whitespace-normal"
                        iconAfter={<ArrowRight className="size-6" />}
                    >
                        {t.code.toFamily(family.name)}
                    </BlockButton>
                </footer>
            </section>
        </Screen>
    );
}
