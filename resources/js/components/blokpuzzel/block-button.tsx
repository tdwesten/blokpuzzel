import { Link } from '@inertiajs/react';
import { cva } from 'class-variance-authority';
import type { VariantProps } from 'class-variance-authority';
import { useState } from 'react';
import type { ComponentProps, ReactNode } from 'react';
import Dots from '@/components/blokpuzzel/dots';
import { Button } from '@/components/ui/button';
import { whenOffline } from '@/lib/blokpuzzel/offline';
import { cn, toUrl } from '@/lib/utils';

const blockButtonVariants = cva(
    [
        'cursor-pointer gap-2 font-bold transition-[translate,box-shadow,background-color] duration-100 motion-reduce:transition-none',
        'lip-5 over:-translate-y-[3px] over:lip-8 pressed:translate-y-1 pressed:lip-1',
        'aria-busy:translate-y-1 aria-busy:cursor-progress aria-busy:lip-1',
        'disabled:pointer-events-auto disabled:translate-y-[5px] disabled:cursor-not-allowed disabled:opacity-100 disabled:lip-0',
        'focus-visible:ring-0 focused:focus-line',
    ],
    {
        variants: {
            look: {
                primary:
                    'bg-white text-dark disabled:bg-[color-mix(in_srgb,white_46%,var(--board))]',
                quiet: 'bg-slot text-board-ink disabled:bg-[color-mix(in_srgb,var(--slot),var(--board)_54%)] disabled:text-board-ink/70 over:bg-[color-mix(in_srgb,var(--slot),var(--board)_47%)]',
                soft: 'bg-soft text-white disabled:bg-[color-mix(in_srgb,var(--slot),var(--board)_54%)] disabled:text-white/70',
                outline: 'border-2 border-[#b4b6f4] bg-soft text-white',
            },
            size: {
                sm: 'h-[47px] rounded-[14px] px-4.5 text-lg/6',
                default: 'h-13 rounded-[14px] px-5 text-lg/6',
                lg: 'h-15 rounded-2xl px-5 text-xl/6',
                xl: 'h-16 rounded-[18px] px-6.5 text-[22px]/6',
                '2xl': 'h-18 rounded-[18px] px-7 text-2xl/7',
                hero: 'h-20 gap-3 rounded-[20px] px-9 text-[28px]/8 lip-6',
                game: 'h-13 rounded-[14px] px-5 text-lg/6 portrait:h-11 portrait:gap-1.5 portrait:rounded-xl portrait:px-3.5 portrait:text-base sideways:h-11 sideways:gap-1.5 sideways:px-3 sideways:text-[15px]',
                key: 'h-11 rounded-xl px-0 text-2xl/7 font-extrabold sm:h-[74px] sm:rounded-[18px] sm:text-[34px]/10',
                icon: 'relative size-10 rounded-xl px-0 after:absolute after:-inset-1',
                square: 'size-18 rounded-[20px] px-0',
            },
        },
        defaultVariants: { look: 'primary', size: 'default' },
    },
);

type Props = Omit<ComponentProps<'button'>, 'aria-busy' | 'onClick'> &
    VariantProps<typeof blockButtonVariants> & {
        /** Makes it a link. An address outside the app opens in a new tab. */
        href?: ComponentProps<typeof Link>['href'];
        /** Stays pressed until the work is done; a string replaces the text meanwhile. */
        busy?: boolean | string;
        icon?: ReactNode;
        /** After the text. Makes room for the jumping blocks while busy. */
        iconAfter?: ReactNode;
        onClick?: () => void;
        'data-force'?: string;
    };

/** Every button is a loose block: you press it in and it springs back. */
export default function BlockButton({
    look,
    size,
    href,
    busy = false,
    icon,
    iconAfter,
    className,
    children,
    onClick,
    type = 'button',
    ...props
}: Props) {
    const [isLeaving, setIsLeaving] = useState(false);
    const isBusy = busy !== false || isLeaving;
    const content = (
        <>
            {isBusy && !iconAfter ? <Dots /> : icon}
            {typeof busy === 'string' ? busy : children}
            {isBusy && iconAfter ? <Dots /> : iconAfter}
        </>
    );
    const shared = {
        variant: null,
        size: null,
        className: cn(blockButtonVariants({ look, size }), className),
        'aria-busy': isBusy || undefined,
    };

    if (href) {
        const url = toUrl(href);
        const label = {
            'aria-label': props['aria-label'],
            'data-force': props['data-force'],
        };

        return (
            <Button {...shared} asChild>
                {url.startsWith('https://') ? (
                    <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        {...label}
                    >
                        {content}
                    </a>
                ) : (
                    <Link
                        href={href}
                        onClick={() => onClick?.()}
                        onStart={() => setIsLeaving(true)}
                        onFinish={() => setIsLeaving(false)}
                        onNetworkError={whenOffline(url)}
                        {...label}
                    >
                        {content}
                    </Link>
                )}
            </Button>
        );
    }

    return (
        <Button
            {...shared}
            {...props}
            type={type}
            onClick={(event) => {
                if (isBusy) {
                    event.preventDefault();
                } else {
                    onClick?.();
                }
            }}
        >
            {content}
        </Button>
    );
}
