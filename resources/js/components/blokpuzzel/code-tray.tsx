import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type Props = {
    /** One or more code rows. */
    children: ReactNode;
    /** What is wrong with the last key. */
    error?: string;
    /** On a phone the words get a little smaller to make room next to them. */
    hasBeside?: boolean;
};

/** The tray that holds the words of a family code. All sizes are in em, see CodeWord. */
export default function CodeTray({
    children,
    error,
    hasBeside = false,
}: Props) {
    return (
        <div
            className={cn(
                'w-max rounded-[4.4em] text-[length:min(10px,calc((100vw-32px)/54))]',
                hasBeside &&
                    'text-[length:min(10px,calc((100vw-32px)/62.4))] max-md:mr-[8.4em]',
                error && '-m-1 bg-white p-1',
            )}
        >
            <ol className="flex w-[54em] flex-col gap-[2em] rounded-[4em] bg-slot p-[1.2em]">
                {children}
            </ol>
            {error && (
                <p
                    role="alert"
                    className="w-0 min-w-full px-6 pt-3 pb-3.5 text-lg/6.5 text-dark"
                >
                    {error}
                </p>
            )}
        </div>
    );
}

/** A word, with next to the tray what you can do with it or how it is doing. */
export function CodeRow({
    label,
    isTurn = false,
    beside,
    children,
}: {
    label: string;
    isTurn?: boolean;
    beside?: ReactNode;
    children: ReactNode;
}) {
    return (
        <li className="relative" aria-current={isTurn ? 'step' : undefined}>
            <span className="sr-only">{label}</span>
            {children}
            {beside && (
                <span className="absolute top-[3.4em] left-[calc(100%+2.4em)] grid size-[7.2em] place-items-center">
                    {beside}
                </span>
            )}
        </li>
    );
}
