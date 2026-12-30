import { Link, useForm } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import BlockButton from '@/components/blokpuzzel/block-button';
import ColorChoice from '@/components/blokpuzzel/color-choice';
import ConnectionLost from '@/components/blokpuzzel/connection-lost';
import Figure, { BedShape, Drawing } from '@/components/blokpuzzel/figure';
import Logo from '@/components/blokpuzzel/logo';
import Screen from '@/components/blokpuzzel/screen';
import TextField from '@/components/blokpuzzel/text-field';
import Title from '@/components/blokpuzzel/title';
import InputError from '@/components/input-error';
import { useConnection } from '@/hooks/use-connection';
import { PUZZLES } from '@/lib/blokpuzzel/levels';
import { STARTER_COLORS } from '@/lib/blokpuzzel/palette';
import { giveGuestProgressTo, guestProgress } from '@/lib/blokpuzzel/progress';
import type { Card } from '@/lib/blokpuzzel/types';
import { play } from '@/routes';
import { join, store } from '@/routes/family';

function builtText(figures: number, hasSolvedToday: boolean): [string, string] {
    if (figures > 0) {
        return [
            `Je hebt al ${figures} ${figures === 1 ? 'figuur' : 'figuren'} gebouwd`,
            figures === 1
                ? 'Dat neem je mee naar je familie.'
                : 'Die neem je mee naar je familie.',
        ];
    }

    return hasSolvedToday
        ? [
              'De puzzel van vandaag is al af',
              'Die is meteen het eerste blokje van je toren.',
          ]
        : ['Hier komen jouw figuren', 'Wat je bouwt, blijft staan.'];
}

export default function CreateFamily() {
    const [{ figures, solved_today }] = useState(guestProgress);
    const {
        data,
        setData,
        errors,
        clearErrors,
        processing,
        submit,
        transform,
    } = useForm({
        name: '',
        family_name: '',
        color: STARTER_COLORS[0],
    });
    const { isLost, watch } = useConnection();
    const [count, explanation] = builtText(figures.length, solved_today);

    transform((data) => ({ ...data, ...guestProgress() }));

    return (
        <Screen
            title="Begin je familie"
            className="flex flex-col gap-8 xl:grid xl:grid-cols-[minmax(0,1fr)_376px] xl:gap-x-12"
        >
            <section
                aria-label="Jouw figuren"
                className="contents min-w-0 xl:flex xl:flex-col"
            >
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <Logo />
                    <BlockButton
                        look="quiet"
                        href={play()}
                        icon={<ArrowLeft className="size-5" />}
                    >
                        Terug naar de puzzel
                    </BlockButton>
                </div>
                <div className="order-1 grid flex-1 grid-cols-3 content-center gap-y-8 [--cell-size:min(28px,calc((100vw-48px)/24))] xl:order-none">
                    {PUZZLES.map((puzzle) => {
                        const isDone = figures.includes(puzzle.id);

                        return (
                            <figure
                                key={puzzle.id}
                                className="flex flex-col items-center justify-end gap-3"
                            >
                                <div
                                    style={{
                                        width: `calc(var(--cell-size) * ${puzzle.cols})`,
                                        height: `calc(var(--cell-size) * ${puzzle.rows})`,
                                    }}
                                >
                                    {isDone ? (
                                        <Figure
                                            puzzle={puzzle}
                                            label={`${puzzle.name}, af`}
                                            className="size-full"
                                        />
                                    ) : (
                                        <Drawing
                                            puzzle={puzzle}
                                            label={`${puzzle.name}, nog niet af`}
                                            className="size-full"
                                        >
                                            <BedShape
                                                cells={puzzle.cells}
                                                className="fill-slot stroke-slot"
                                            />
                                        </Drawing>
                                    )}
                                </div>
                                <figcaption className="leading-5 font-bold">
                                    {puzzle.name}
                                </figcaption>
                            </figure>
                        );
                    })}
                </div>
                <div className="order-1 xl:order-none">
                    <p className="mb-1 text-2xl/7.5 font-extrabold">{count}</p>
                    <p>{explanation}</p>
                </div>
            </section>

            <section className="flex flex-col">
                <header>
                    <Title>Begin je familie</Title>
                    <p className="mt-2 text-pretty">
                        Geen e-mail en geen wachtwoord. Alleen een voornaam en
                        een naam voor je familie.
                    </p>
                </header>
                <form
                    className="mt-7 flex flex-col gap-6"
                    noValidate
                    onSubmit={(event) => {
                        event.preventDefault();
                        submit(store(), {
                            ...watch,
                            onSuccess: ({ props }) =>
                                giveGuestProgressTo((props.player as Card).id),
                        });
                    }}
                >
                    <TextField
                        label="Hoe heet jij?"
                        name="name"
                        maxLength={20}
                        fullHint="Een naam heeft hooguit 20 letters."
                        value={data.name}
                        onValueChange={(name) => {
                            setData('name', name);
                            clearErrors('name');
                        }}
                        error={errors.name}
                    />
                    <TextField
                        label="Hoe heet jullie familie?"
                        name="family_name"
                        maxLength={30}
                        fullHint="Een familienaam heeft hooguit 30 letters."
                        value={data.family_name}
                        onValueChange={(name) => {
                            setData('family_name', name);
                            clearErrors('family_name');
                        }}
                        error={errors.family_name}
                    />
                    <fieldset>
                        <legend className="mb-3.5 text-base/5 font-bold">
                            Kies je blokje
                        </legend>
                        <div className="grid grid-cols-5 gap-x-3 gap-y-4">
                            {STARTER_COLORS.map((color) => (
                                <ColorChoice
                                    key={color}
                                    look="square"
                                    color={color}
                                    isChosen={color === data.color}
                                    onChoose={() => {
                                        setData('color', color);
                                        clearErrors('color');
                                    }}
                                />
                            ))}
                        </div>
                        <InputError
                            message={errors.color}
                            className="mt-3 text-base/5.5 text-white dark:text-white"
                        />
                    </fieldset>
                    {isLost && <ConnectionLost />}
                    <BlockButton
                        type="submit"
                        size="lg"
                        busy={processing && 'Code maken'}
                        className="mt-3 w-full"
                    >
                        Maak familiecode
                    </BlockButton>
                </form>
                <p className="mt-auto pt-6 xl:pt-4">
                    Al een code?{' '}
                    <Link
                        href={join()}
                        className="rounded-sm font-bold underline decoration-2 underline-offset-3 focused:focus-line"
                    >
                        Vul hem in
                    </Link>
                </p>
            </section>
        </Screen>
    );
}
