import { useForm, usePoll } from '@inertiajs/react';
import { ArrowRight, Check, Link } from 'lucide-react';
import { useEffect, useState } from 'react';
import BlockButton from '@/components/blokpuzzel/block-button';
import { FamilyCode } from '@/components/blokpuzzel/code-word';
import ConnectionLost from '@/components/blokpuzzel/connection-lost';
import House, { HOUSE_PLACES, HouseGuest } from '@/components/blokpuzzel/house';
import Logo from '@/components/blokpuzzel/logo';
import Screen from '@/components/blokpuzzel/screen';
import TextField from '@/components/blokpuzzel/text-field';
import Title from '@/components/blokpuzzel/title';
import { useClipboard } from '@/hooks/use-clipboard';
import { useConnection } from '@/hooks/use-connection';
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
                    {result === 'copied' ? 'Gekopieerd' : 'Kopieer link'}
                </span>
            </BlockButton>
            {result === 'failed' && (
                <p role="alert" className="order-1 text-base/5.5 sm:col-span-2">
                    Kopiëren lukt hier niet. Dit is de link:{' '}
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
    const { isLost, watch } = useConnection();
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
            return 'jij';
        }

        return playersHere.includes(id) ? 'speelt hier' : undefined;
    };

    const message = `Doe je mee met Blokpuzzel? Elke dag bouwen we allemaal dezelfde puzzel. ${link}`;

    return (
        <Screen
            title="Jullie code"
            className="flex flex-col gap-8 xl:relative xl:grid xl:grid-cols-[minmax(0,1fr)_440px] xl:gap-x-16"
        >
            <div className="xl:absolute xl:top-8 xl:left-8">
                <Logo />
            </div>
            <section
                aria-label="Wie er in de familie zit"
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
                    {isFull
                        ? 'Jullie huis is vol. Er passen zes blokjes in.'
                        : 'Vult iemand de code in, dan valt zijn blokje op zijn plek.'}
                </p>
                <p role="status" className="sr-only">
                    {newcomers.length > 0 &&
                        `${listNames(newcomers)} ${newcomers.length === 1 ? 'doet' : 'doen'} mee.`}
                </p>
            </section>

            <section className="flex min-h-0 flex-col">
                <header>
                    <Title>Jullie code</Title>
                    <p className="mt-2">
                        {isFull
                            ? 'Met deze code speel je verder op een ander apparaat.'
                            : 'Geef hem door. Wie hem invult, doet mee.'}
                    </p>
                </header>
                <div className="mt-7">
                    <FamilyCode words={family.code} size="large" />
                </div>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    <CopyLink link={link} />
                    <BlockButton
                        look="soft"
                        href={`https://wa.me/?text=${encodeURIComponent(message)}`}
                        className="px-2"
                    >
                        Stuur via WhatsApp
                    </BlockButton>
                </div>
                <p className="mt-5 text-base/5.5">
                    Wie de code heeft, ziet jullie namen en torens en kan
                    meespelen. Deel hem alleen met familie.
                </p>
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
                            label="Speelt er nog iemand op dit apparaat?"
                            placeholder="Voornaam"
                            name="name"
                            maxLength={20}
                            fullHint="Een naam heeft hooguit 20 letters."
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
                                    Voeg toe
                                </BlockButton>
                            }
                        />
                        {isLost && <ConnectionLost className="mt-3" />}
                    </form>
                )}
                <footer className="mt-auto pt-8 pb-[5px]">
                    <p className="mb-4 text-base/5.5">
                        De code staat altijd op jullie familiescherm.
                    </p>
                    <BlockButton
                        look="soft"
                        size="xl"
                        href={show()}
                        className="h-auto min-h-16 max-w-full py-1 whitespace-normal"
                        iconAfter={<ArrowRight className="size-6" />}
                    >
                        Naar {family.name}
                    </BlockButton>
                </footer>
            </section>
        </Screen>
    );
}
