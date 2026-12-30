import Face from '@/components/blokpuzzel/face';
import { t } from '@/lib/blokpuzzel/language';
import { blockStyle, WORD_COLORS } from '@/lib/blokpuzzel/palette';
import type { BlockColor, Point } from '@/lib/blokpuzzel/types';
import { cn } from '@/lib/utils';

export type WordStatus =
    | 'idle'
    | 'turn'
    | 'notALetter'
    | 'checking'
    | 'correct'
    | 'wrong'
    | 'changing'
    | 'waiting';

type Props = {
    letters: string;
    color: BlockColor;
    status: WordStatus;
    /** Which letter is next. */
    cursor?: number;
    /** Where a wrong word looks: at the others. */
    wrongLook?: Point;
};

function faceOf(
    letters: string,
    status: WordStatus,
    wrongLook: Point,
): Parameters<typeof Face>[0] {
    switch (status) {
        case 'waiting':
            return { eyes: 'closed', mouth: 'flat', light: true };
        case 'notALetter':
            return { look: [6, 0], mouth: 'wobble', light: true };
        case 'checking':
            return { look: [7, 0], mouth: 'flat' };
        case 'correct':
            return { eyes: 'happy', mouth: 'laugh' };
        case 'wrong':
            return { look: wrongLook, mouth: 'wobble' };
        case 'changing':
            return { look: [7, 1] };
        case 'idle':
        case 'turn':
            if (letters.length === 3) {
                return { look: [3, 5] };
            }

            return {
                eyes: letters.length > 0 ? 'half' : 'closed',
                look: [6, 1],
                mouth: 'flat',
                light: true,
            };
    }
}

/**
 * One word of the family code. The block sleeps until it has three letters.
 * All sizes are in em: one em is ten pixels at full size.
 */
export default function CodeWord({
    letters,
    color,
    status,
    cursor = letters.length,
    wrongLook = [4, -4],
}: Props) {
    const isBlock = letters.length === 3 && status !== 'waiting';
    const isTurn = status === 'turn' || status === 'notALetter';
    const isChanging = status === 'changing';

    return (
        <div
            aria-hidden="true"
            style={blockStyle(color)}
            className={cn(
                'grid h-[14em] grid-cols-[12.8em_repeat(3,11.2em)] items-center gap-x-[1em] rounded-[2.8em] pr-[1.4em] pl-[.8em]',
                isBlock
                    ? 'bg-block text-dark shadow-[0_.8em_0_var(--lip)]'
                    : 'text-white',
                isTurn &&
                    !isBlock &&
                    'outline-4 -outline-offset-4 outline-white outline-dashed',
                isChanging && 'chosen-line',
                status === 'waiting' && '*:opacity-50',
            )}
        >
            <Face
                size="word"
                className="size-[11.6em] justify-self-center"
                {...faceOf(letters, status, wrongLook)}
            />
            {[0, 1, 2].map((index) => {
                const isNext = (isTurn || isChanging) && index === cursor;

                return (
                    <span
                        key={index}
                        className={cn(
                            'grid h-[11.2em] place-items-center rounded-[2.2em]',
                            isBlock ? 'bg-stud' : 'bg-cell',
                            isNext && 'bg-white text-dark',
                        )}
                    >
                        {letters[index] ? (
                            <span className="text-[8em] leading-none font-extrabold">
                                {letters[index]}
                            </span>
                        ) : (
                            isNext && (
                                <span className="h-[6em] w-[.4em] rounded-xs bg-dark motion-safe:animate-caret" />
                            )
                        )}
                    </span>
                );
            })}
        </div>
    );
}

/** The code to pass on: three words, each on its own block. */
export function FamilyCode({
    words,
    size = 'default',
}: {
    words: string[];
    size?: 'default' | 'large';
}) {
    const isLarge = size === 'large';

    return (
        <div
            role="img"
            aria-label={t.code.spelled(words.join(' ').toLowerCase())}
            className={cn(
                'flex gap-2',
                isLarge &&
                    'grid grid-cols-3 gap-2.5 rounded-3xl bg-slot px-3.5 pt-3.5 pb-5',
            )}
        >
            {words.map((word, index) => (
                <b
                    key={word}
                    style={blockStyle(WORD_COLORS[index])}
                    className={cn(
                        'grid place-items-center rounded-xl bg-block font-extrabold text-dark',
                        isLarge
                            ? 'h-25 rounded-2xl text-[32px] tracking-[.02em] lip-6 sm:text-[44px]'
                            : 'h-11 w-18 text-[22px] lip-5',
                    )}
                >
                    {word}
                </b>
            ))}
        </div>
    );
}
