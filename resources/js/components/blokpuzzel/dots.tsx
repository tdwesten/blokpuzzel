import { cn } from '@/lib/utils';

const DOTS = [
    'translate-y-0 [animation-delay:-.15s]',
    '-translate-y-[5px] [animation-delay:-.3s]',
    'translate-y-[3px]',
];

/** Three blocks that jump in turn: busy. */
export default function Dots({ size = 'sm' }: { size?: 'sm' | 'lg' }) {
    return (
        <span
            aria-hidden="true"
            className={cn(
                'inline-flex flex-none items-center gap-[3px]',
                size === 'lg' && 'h-12 gap-1',
            )}
        >
            {DOTS.map((dot) => (
                <i
                    key={dot}
                    className={cn(
                        'size-2 rounded-[3px] bg-current motion-safe:translate-none motion-safe:animate-hop',
                        size === 'lg' && 'size-3 rounded-sm',
                        dot,
                    )}
                />
            ))}
        </span>
    );
}
