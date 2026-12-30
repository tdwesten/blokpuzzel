import type { CSSProperties } from 'react';
import type { BlockColor } from '@/lib/blokpuzzel/types';

/** The hex values are the tokens in resources/css/app.css. */
export const COLOR_NAMES: Record<BlockColor, string> = {
    red: 'Rood',
    orange: 'Oranje',
    yellow: 'Geel',
    green: 'Groen',
    mint: 'Mint',
    sky: 'Lichtblauw',
    blue: 'Blauw',
    purple: 'Paars',
    pink: 'Roze',
    white: 'Wit',
    navy: 'Donkerblauw',
};

/** The colors to choose from when you start a family. */
export const STARTER_COLORS: BlockColor[] = [
    'pink',
    'yellow',
    'white',
    'orange',
    'green',
    'sky',
    'red',
    'mint',
    'purple',
    'blue',
];

/** The colors somebody new in a family is offered, if they are still free. */
export const NEWCOMER_COLORS: BlockColor[] = [
    'white',
    'red',
    'sky',
    'mint',
    'pink',
    'yellow',
    'orange',
    'green',
    'purple',
    'blue',
];

/** The colors of free building. */
export const PAINT_COLORS: BlockColor[] = [
    'red',
    'orange',
    'yellow',
    'green',
    'sky',
    'blue',
    'purple',
    'pink',
    'white',
];

/** The colors of the three words of a family code. */
export const WORD_COLORS: BlockColor[] = ['red', 'sky', 'mint'];

/** Sets the color of a block, with the darker edge below it and the studs on top. */
export function blockStyle(color: BlockColor): CSSProperties {
    const block = `var(--color-block-${color})`;

    return {
        '--block': block,
        '--lip': `color-mix(in srgb, ${block}, var(--color-shade) 32%)`,
        '--stud': `color-mix(in srgb, ${block}, var(--color-shade) 13%)`,
    } as CSSProperties;
}
