import { Link, useForm } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import BlockButton from '@/components/blokpuzzel/block-button';
import Brand from '@/components/blokpuzzel/brand';
import ColorChoice from '@/components/blokpuzzel/color-choice';
import ConnectionLost from '@/components/blokpuzzel/connection-lost';
import Figure, { BedShape, Drawing } from '@/components/blokpuzzel/figure';
import Screen from '@/components/blokpuzzel/screen';
import TextField from '@/components/blokpuzzel/text-field';
import Title from '@/components/blokpuzzel/title';
import InputError from '@/components/input-error';
import { useConnection } from '@/hooks/use-connection';
import { t } from '@/lib/blokpuzzel/language';
import { PUZZLES } from '@/lib/blokpuzzel/levels';
import { STARTER_COLORS } from '@/lib/blokpuzzel/palette';
import { giveGuestProgressTo, guestProgress } from '@/lib/blokpuzzel/progress';
import type { Card } from '@/lib/blokpuzzel/types';
import { play } from '@/routes';
import { join, store } from '@/routes/family';

function builtText(figures: number, hasSolvedToday: boolean): [string, string] {
    if (figures > 0) {
        return t.create.built(figures);
    }

    return hasSolvedToday ? t.create.builtToday : t.create.builtNothing;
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
    const { problem, watch } = useConnection();
    const [count, explanation] = builtText(figures.length, solved_today);

    transform((data) => ({ ...data, ...guestProgress() }));

    return (
        <Screen
            title={t.create.title}
            className="flex flex-col gap-8 xl:grid xl:grid-cols-[minmax(0,1fr)_376px] xl:gap-x-12"
        >
            <section
                aria-label={t.create.figures}
                className="contents min-w-0 xl:flex xl:flex-col"
            >
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <Brand />
                    <BlockButton
                        look="quiet"
                        href={play()}
                        icon={<ArrowLeft className="size-5" />}
                    >
                        {t.create.back}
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
                                            label={t.figureDone(puzzle)}
                                            className="size-full"
                                        />
                                    ) : (
                                        <Drawing
                                            puzzle={puzzle}
                                            label={t.figureNotDone(puzzle)}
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
                    <Title>{t.create.title}</Title>
                    <p className="mt-2 text-pretty">{t.create.intro}</p>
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
                        label={t.create.name}
                        name="name"
                        maxLength={20}
                        fullHint={t.create.nameFull}
                        value={data.name}
                        onValueChange={(name) => {
                            setData('name', name);
                            clearErrors('name');
                        }}
                        error={errors.name}
                    />
                    <TextField
                        label={t.create.familyName}
                        name="family_name"
                        maxLength={30}
                        fullHint={t.create.familyNameFull}
                        value={data.family_name}
                        onValueChange={(name) => {
                            setData('family_name', name);
                            clearErrors('family_name');
                        }}
                        error={errors.family_name}
                    />
                    <fieldset>
                        <legend className="mb-3.5 text-base/5 font-bold">
                            {t.create.block}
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
                    {problem && <ConnectionLost problem={problem} />}
                    <BlockButton
                        type="submit"
                        size="lg"
                        busy={processing && t.create.busy}
                        className="mt-3 w-full"
                    >
                        {t.create.submit}
                    </BlockButton>
                </form>
                <p className="mt-auto pt-6 xl:pt-4">
                    {t.create.haveCode}{' '}
                    <Link
                        href={join()}
                        className="rounded-sm font-bold underline decoration-2 underline-offset-3 focused:focus-line"
                    >
                        {t.create.fillIn}
                    </Link>
                </p>
            </section>
        </Screen>
    );
}
