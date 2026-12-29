import { Link } from '@inertiajs/react';
import type { ComponentProps, ReactNode } from 'react';
import Dots from '@/components/blokpuzzel/dots';
import { whenOffline } from '@/lib/blokpuzzel/offline';
import { cn, toUrl } from '@/lib/utils';

type Props = {
    label: ReactNode;
    icon: ReactNode;
    /** You are here. */
    current?: 'page' | 'true';
    busy?: boolean;
    disabled?: boolean;
    href?: ComponentProps<typeof Link>['href'];
    onClick?: () => void;
    className?: string;
    'aria-label'?: string;
    'data-force'?: string;
};

/** A place to go to, in the menu on the left. */
export default function RailTile({
    label,
    icon,
    current,
    busy = false,
    disabled,
    href,
    onClick,
    className,
    ...props
}: Props) {
    const shared = {
        ...props,
        'aria-current': current,
        'aria-busy': busy || undefined,
        className: cn(
            'flex min-h-[87px] w-24 flex-none cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl p-2 text-center text-sm/4 font-bold outline-none',
            'aria-busy:cursor-progress aria-busy:bg-slot over:bg-slot pressed:bg-cell pressed:*:translate-y-0.5 focused:focus-line',
            'disabled:cursor-not-allowed disabled:text-board-ink/70 disabled:*:first:opacity-40',
            current && 'bg-white text-dark over:bg-white pressed:bg-white',
            className,
        ),
    };
    const content = (
        <>
            {busy ? <Dots size="lg" /> : icon}
            <span>{label}</span>
        </>
    );

    return href ? (
        <Link href={href} onNetworkError={whenOffline(toUrl(href))} {...shared}>
            {content}
        </Link>
    ) : (
        <button type="button" onClick={onClick} disabled={disabled} {...shared}>
            {content}
        </button>
    );
}
