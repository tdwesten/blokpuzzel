import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function SheetHeading({ children }: { children: ReactNode }) {
    return <h2 className="text-2xl/7.5 font-extrabold">{children}</h2>;
}

/** One component in one state, with what it is and what it does. */
export function State({
    name,
    text,
    isTextFirst = false,
    className,
    children,
}: {
    name: string;
    text: string;
    isTextFirst?: boolean;
    className?: string;
    children: ReactNode;
}) {
    return (
        <article className={cn('flex min-w-0 flex-col', className)}>
            <div className={cn(!isTextFirst && 'order-1 mt-4.5')}>
                <h3 className="text-lg/6 font-bold">{name}</h3>
                <p
                    className={cn(
                        'text-base/5.5',
                        isTextFirst ? 'text-pretty' : 'mt-0.5 text-balance',
                    )}
                >
                    {text}
                </p>
            </div>
            {children}
        </article>
    );
}
