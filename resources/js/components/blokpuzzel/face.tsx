import { useGaze } from '@/hooks/use-gaze';
import { cn } from '@/lib/utils';
import type { Point } from '@/lib/blokpuzzel/types';

type EyeProps = {
    x: number;
    y: number;
    radius: number;
    line: number;
    pupil: number;
    look: Point;
    /** Looks at the pointer, and where it is told to when there is none. */
    isFollowing?: boolean;
    className?: string;
};

/** One open eye. The pupil moves to where it looks. */
export function Eye({
    x,
    y,
    radius,
    line,
    pupil,
    look,
    isFollowing = false,
    className,
}: EyeProps) {
    const gaze = useGaze(radius - line / 2 - pupil, look);

    return (
        <g className={cn('origin-center [transform-box:fill-box]', className)}>
            <circle
                cx={x}
                cy={y}
                r={radius}
                strokeWidth={line}
                className="fill-white stroke-dark"
            />
            <circle
                cx={x + look[0]}
                cy={y + look[1]}
                r={pupil}
                ref={isFollowing ? gaze : undefined}
                className={cn(
                    'fill-dark',
                    isFollowing && 'transition-transform duration-150 ease-out',
                )}
            />
        </g>
    );
}

export type Mouth =
    | 'smile'
    | 'grin'
    | 'cheer'
    | 'open'
    | 'laugh'
    | 'flat'
    | 'wobble'
    | 'none';
export type Eyes = 'open' | 'closed' | 'half' | 'happy';
export type FaceSize = 'small' | 'word' | 'wide';

const SMALL_MOUTHS: Record<Exclude<Mouth, 'none'>, string> = {
    smile: 'M38 70q12 12 24 0',
    grin: 'M36 68q14 14 28 0',
    cheer: 'M36 68q14 14 28 0',
    open: 'M36 67h28a14 14 0 0 1-28 0z',
    laugh: 'M36 64h28q-2 16-14 16t-14-16z',
    flat: 'M44 71h12',
    wobble: 'M38 73q6-7 12 0t12 0',
};

/** The mouth between the big eyes, on a block of two cells wide. */
const WIDE_MOUTHS: typeof SMALL_MOUTHS = {
    ...SMALL_MOUTHS,
    smile: 'M83 64q17 19 34 0',
    grin: 'M83 66q17 13 34 0',
    open: 'M84 62h32a16 16 0 0 1-32 0z',
};

const EYES = {
    small: { left: 32, right: 68, y: 42, radius: 13, line: 5, pupil: 7 },
    word: { left: 32, right: 68, y: 42, radius: 15, line: 5, pupil: 7 },
    wide: { left: 52, right: 148, y: 42, radius: 25, line: 6, pupil: 12 },
};

type FaceProps = {
    /** Small and word are drawn on 100 by 100, wide on 200 by 100. */
    size?: FaceSize;
    eyes?: Eyes;
    mouth?: Mouth;
    look?: Point;
    /** White lines, for a face without a block. */
    light?: boolean;
};

/** Two eyes and a mouth, to draw inside an svg. */
export function FaceDrawing({
    size = 'small',
    eyes = 'open',
    mouth = 'smile',
    look = [2, -2],
    light = false,
}: FaceProps) {
    const { left, right, y, radius, line, pupil } = EYES[size];
    const eye = { y, radius, line, pupil, look };
    const mouths = size === 'wide' ? WIDE_MOUTHS : SMALL_MOUTHS;

    return (
        <>
            <g
                className={cn('fill-none stroke-dark', light && 'stroke-white')}
                strokeWidth={size === 'wide' ? 8 : 6}
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                {(eyes === 'closed' || eyes === 'half') && (
                    <path d="M19 42q13 11 26 0" />
                )}
                {eyes === 'closed' && <path d="M55 42q13 11 26 0" />}
                {eyes === 'happy' && (
                    <path d="M20 46q12-16 24 0M56 46q12-16 24 0" />
                )}
                {mouth !== 'none' && (
                    <path
                        d={mouths[mouth]}
                        className={cn(
                            (mouth === 'open' || mouth === 'laugh') &&
                                'fill-dark',
                        )}
                    />
                )}
            </g>
            {eyes === 'open' && <Eye {...eye} x={left} />}
            {(eyes === 'open' || eyes === 'half') && <Eye {...eye} x={right} />}
        </>
    );
}

export default function Face({
    className,
    viewBox = '0 0 100 100',
    ...face
}: FaceProps & { className?: string; viewBox?: string }) {
    return (
        <svg viewBox={viewBox} className={className} aria-hidden="true">
            <FaceDrawing {...face} />
        </svg>
    );
}
