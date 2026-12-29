import { Head } from '@inertiajs/react';
import type { ComponentProps } from 'react';
import type { Theme } from '@/lib/blokpuzzel/types';
import { cn } from '@/lib/utils';

/** The colored page every Blokpuzzel screen is on. */
export default function Screen({
    title,
    theme = 'night',
    className,
    children,
    ...props
}: ComponentProps<'main'> & { title: string; theme?: Theme }) {
    return (
        <>
            <Head title={title} />
            <main
                data-theme={theme}
                className={cn(
                    'min-h-dvh overflow-x-clip safe-edges bg-board p-4 font-game text-lg/6.5 font-medium text-board-ink xl:p-8',
                    className,
                )}
                {...props}
            >
                {children}
            </main>
        </>
    );
}
