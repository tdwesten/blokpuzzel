import { localeNow } from '@/lib/blokpuzzel/language';
import type { Locale } from '@/lib/blokpuzzel/language';
import type { Card } from '@/lib/blokpuzzel/types';

/** Widths of the bold Rubik letters, in parts of the letter size. A little too wide is safe. */
const LETTER_WIDTHS: [RegExp, number][] = [
    [/[mwMWœ]/, 0.92],
    [/[ijl.,:!¡'’ \u00a0]/, 0.31],
    [/[ftrI-]/, 0.43],
    [/[A-Z]/, 0.69],
];

/** How wide a text gets, in parts of its letter size. */
export const textWidth = (text: string): number =>
    Array.from(text.normalize('NFD').replace(/\p{M}/gu, '')).reduce(
        (width, letter) =>
            width +
            (LETTER_WIDTHS.find(([letters]) => letters.test(letter))?.[1] ??
                0.6),
        0,
    );

/**
 * Makes a name fit: first break it on a space or hyphen, then smaller letters. Never cut it off.
 */
export function fitName(
    name: string,
    width: number,
    sizes: number[],
    maxLines = 2,
): { lines: string[]; size: number } {
    const parts = name.trim().split(/(?<=[\s-])/);
    const smallest = sizes[sizes.length - 1];
    let lines: string[] = [];

    for (const size of sizes) {
        lines = [];

        for (const part of parts) {
            const longer = (lines.at(-1) ?? '') + part;

            if (lines.length > 0 && textWidth(longer.trim()) * size <= width) {
                lines[lines.length - 1] = longer;
            } else {
                lines.push(part);
            }
        }

        lines = lines.map((line) => line.trim());

        if (
            lines.length <= maxLines &&
            lines.every((line) => textWidth(line) * size <= width)
        ) {
            return { lines, size };
        }
    }

    if (lines.length > maxLines) {
        const half = Math.ceil(parts.length / 2);
        lines = [parts.slice(0, half), parts.slice(half)].map((line) =>
            line.join('').trim(),
        );
    }

    return {
        lines,
        size: Math.min(smallest, width / Math.max(...lines.map(textWidth))),
    };
}

export const capitalize = (text: string): string =>
    text.charAt(0).toUpperCase() + text.slice(1);

/** Counts in the way of a language: "1 blokje", "2 blokjes". French has "0 bloc" as well. */
export function plural(
    locale: Locale,
    words: { one: string; other: string },
): (count: number) => string {
    const rules = new Intl.PluralRules(locale);

    return (count) =>
        `${count} ${rules.select(count) === 'one' ? words.one : words.other}`;
}

/** "Dinsdag 29 december". */
export const dayName = (date: string): string =>
    capitalize(
        new Intl.DateTimeFormat(localeNow() === 'en' ? 'en-GB' : localeNow(), {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
        }).format(new Date(`${date}T12:00`)),
    );

/** "Laura, Opa Tom en Oma Joan". */
export const listNames = (cards: Pick<Card, 'name'>[]): string =>
    new Intl.ListFormat(localeNow()).format(cards.map(({ name }) => name));
