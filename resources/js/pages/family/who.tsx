import { router, useForm } from '@inertiajs/react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useId, useState } from 'react';
import BlockButton from '@/components/blokpuzzel/block-button';
import ColorChoice, { TakenColor } from '@/components/blokpuzzel/color-choice';
import ConnectionLost from '@/components/blokpuzzel/connection-lost';
import House, { HOUSE_PLACES, HouseBlock } from '@/components/blokpuzzel/house';
import Logo from '@/components/blokpuzzel/logo';
import Screen from '@/components/blokpuzzel/screen';
import TextField from '@/components/blokpuzzel/text-field';
import Title from '@/components/blokpuzzel/title';
import { useConnection } from '@/hooks/use-connection';
import { COLOR_NAMES, NEWCOMER_COLORS } from '@/lib/blokpuzzel/palette';
import { giveGuestProgressTo, guestProgress } from '@/lib/blokpuzzel/progress';
import type { BlockColor, Card } from '@/lib/blokpuzzel/types';
import { join } from '@/routes/family';
import { choose, store } from '@/routes/family/who';

const OFFERED = 4;

type Props = { family: { name: string }; members: Card[]; isFull: boolean };

const freeColors = (members: Card[]): BlockColor[] =>
    NEWCOMER_COLORS.filter(
        (color) => !members.some((member) => member.color === color),
    );

export default function Who({ family, members, isFull }: Props) {
    const colorLabel = useId();
    /** What was free on arrival. If somebody is quicker, their color shows as taken. */
    const [offered, setOffered] = useState(() =>
        freeColors(members).slice(0, OFFERED),
    );
    const [chosenId, setChosenId] = useState<number | null>(null);
    const {
        data,
        setData,
        errors,
        clearErrors,
        processing,
        submit,
        transform,
    } = useForm({ name: '', color: offered[0] });

    const { isLost, watch } = useConnection();
    /** Whether that was a tap on somebody in the house. */
    const [isHouseLost, setIsHouseLost] = useState(false);

    transform((data) => ({ ...data, ...guestProgress() }));

    const ownerOf = (color: BlockColor) =>
        members.find((member) => member.color === color);

    const iAm = ({ id }: Card) =>
        router.post(choose(id), guestProgress(), {
            ...watch,
            onStart: () => {
                setChosenId(id);
                setIsHouseLost(true);
            },
            onSuccess: () => giveGuestProgressTo(id),
            onFinish: () => setChosenId(null),
        });

    const place = HOUSE_PLACES[members.length];
    const name = data.name.trim();
    const hasColor = data.color && !ownerOf(data.color);

    return (
        <Screen
            title="Wie ben jij?"
            className="flex flex-col gap-6 xl:grid xl:grid-cols-[minmax(0,1fr)_440px] xl:grid-rows-[52px_minmax(0,1fr)] xl:gap-x-16 xl:gap-y-5"
        >
            <div className="flex flex-wrap items-start justify-between gap-3 xl:contents">
                <div>
                    <Logo />
                </div>
                <BlockButton
                    look="quiet"
                    href={join()}
                    className="justify-self-end"
                    icon={<ArrowLeft className="size-5" />}
                >
                    Andere code
                </BlockButton>
            </div>
            <section className="flex min-w-0 flex-col">
                <header>
                    <Title>Wie ben jij?</Title>
                    <p className="mt-2">
                        Je bent bij <b className="font-bold">{family.name}</b>.
                        Speel je al mee? Tik op je eigen blokje.
                        <br />
                        Dan ga je verder, ook op een nieuw apparaat.
                    </p>
                </header>
                {isLost && isHouseLost && <ConnectionLost className="mt-4" />}
                <div className="mt-10 mb-[7px] w-full max-w-[614px] self-center px-[7px] xl:mt-auto xl:self-start">
                    <House taken={members.length}>
                        {members.map((member, index) => (
                            <HouseBlock
                                key={member.id}
                                place={HOUSE_PLACES[index]}
                                color={member.color}
                                name={member.name}
                                label={`Ik ben ${member.name}`}
                                busy={chosenId === member.id}
                                disabled={
                                    chosenId !== null && chosenId !== member.id
                                }
                                onClick={() => iAm(member)}
                            />
                        ))}
                        {!isFull && place && hasColor && (
                            <HouseBlock
                                isFloating
                                place={place}
                                color={data.color}
                                name={name || 'Jij'}
                                label={`Jouw blokje: ${name || 'nog zonder naam'}, ${COLOR_NAMES[data.color].toLowerCase()}`}
                            />
                        )}
                    </House>
                </div>
            </section>

            {isFull ? (
                <section>
                    <h2 className="pt-2.5 text-[32px]/10.5 font-extrabold tracking-title">
                        Jullie huis is vol
                    </h2>
                    <p className="mt-2">
                        Er passen zes blokjes in.
                        <br />
                        Tik op je eigen blokje om mee te spelen.
                    </p>
                </section>
            ) : (
                <form
                    className="flex flex-col"
                    noValidate
                    onSubmit={(event) => {
                        event.preventDefault();
                        submit(store(), {
                            ...watch,
                            onStart: () => setIsHouseLost(false),
                            onSuccess: ({ props }) =>
                                giveGuestProgressTo((props.player as Card).id),
                        });
                    }}
                >
                    <h2 className="pt-2.5 text-[32px]/10.5 font-extrabold tracking-title">
                        Ben je nieuw?
                    </h2>
                    <p className="mt-2">
                        Kies een naam en een kleur. Meer hoeft niet.
                    </p>
                    <TextField
                        look="card"
                        label="Je voornaam of bijnaam"
                        name="name"
                        maxLength={20}
                        fullHint="Een naam heeft hooguit 20 letters."
                        value={data.name}
                        onValueChange={(value) => {
                            setData('name', value);
                            clearErrors('name');
                        }}
                        error={errors.name}
                        className="mt-7"
                    />
                    <div className="mt-7">
                        <h3
                            id={colorLabel}
                            className="mb-2 flex justify-between leading-6 font-bold"
                        >
                            Kies een vrije kleur{' '}
                            <span className="font-medium">
                                {hasColor && COLOR_NAMES[data.color]}
                            </span>
                        </h3>
                        <div
                            role="radiogroup"
                            aria-labelledby={colorLabel}
                            className="grid grid-cols-2 gap-5 rounded-[28px] bg-slot p-4"
                        >
                            {offered.map((color) => {
                                const owner = ownerOf(color);

                                return owner ? (
                                    <TakenColor key={color} card={owner} />
                                ) : (
                                    <ColorChoice
                                        key={color}
                                        look="wide"
                                        color={color}
                                        isChosen={color === data.color}
                                        onChoose={() => {
                                            setData('color', color);
                                            clearErrors('color');
                                        }}
                                    />
                                );
                            })}
                        </div>
                        {errors.color && (
                            <p role="alert" className="mt-3 text-base/5.5">
                                {errors.color}
                            </p>
                        )}
                        {offered.every(ownerOf) && (
                            <BlockButton
                                look="soft"
                                className="mt-3"
                                onClick={() =>
                                    setOffered(
                                        freeColors(members).slice(0, OFFERED),
                                    )
                                }
                            >
                                Laat andere kleuren zien
                            </BlockButton>
                        )}
                    </div>
                    <footer className="mt-auto pt-6 pb-[5px]">
                        <p className="mb-4 text-base/5.5">
                            Je familie ziet alleen je naam en je toren.
                            <br />
                            Geen e-mail, geen wachtwoord.
                        </p>
                        {isLost && !isHouseLost && (
                            <ConnectionLost className="mb-4" />
                        )}
                        <BlockButton
                            type="submit"
                            size="xl"
                            busy={processing}
                            iconAfter={<ArrowRight className="size-6" />}
                        >
                            Doe mee
                        </BlockButton>
                    </footer>
                </form>
            )}
        </Screen>
    );
}
