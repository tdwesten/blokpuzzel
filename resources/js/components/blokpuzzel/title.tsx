import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

export default function Title({ className, ...props }: ComponentProps<'h1'>) {
    return (
        <h1
            className={cn(
                'text-[40px]/11 font-extrabold tracking-title text-balance outline-none xl:text-5xl/13',
                className,
            )}
            {...props}
        />
    );
}
