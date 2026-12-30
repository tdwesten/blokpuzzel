import type { ReactNode } from 'react';
import type { Locale } from '@/lib/blokpuzzel/language';

/** Flat blocks with a darker edge below, in the colors of the game. */
const FLAGS: Record<Locale, ReactNode> = {
    nl: (
        <>
            <rect y="4" width="48" height="36" rx="9" fill="#2548bb" />
            <path
                d="M0 12V9a9 9 0 0 1 9-9h30a9 9 0 0 1 9 9v3z"
                fill="#f0402f"
            />
            <path d="M0 12h48v12H0z" fill="#fff" />
            <path
                d="M0 24h48v3a9 9 0 0 1-9 9H9a9 9 0 0 1-9-9z"
                fill="#2f62f0"
            />
        </>
    ),
    en: (
        <>
            <rect y="4" width="48" height="36" rx="9" fill="#2548bb" />
            <rect width="48" height="36" rx="9" fill="#2f62f0" />
            <path
                d="M6.4 4.8 41.6 31.2M41.6 4.8 6.4 31.2"
                stroke="#fff"
                strokeWidth="8"
                strokeLinecap="round"
            />
            <path
                d="M6.4 4.8 41.6 31.2M41.6 4.8 6.4 31.2"
                stroke="#f0402f"
                strokeWidth="3"
                strokeLinecap="round"
            />
            <path d="M24 0v36M0 18h48" stroke="#fff" strokeWidth="12" />
            <path d="M24 0v36M0 18h48" stroke="#f0402f" strokeWidth="7" />
        </>
    ),
    fr: (
        <>
            <g transform="translate(0 4)">
                <path
                    d="M16 0H9a9 9 0 0 0-9 9v18a9 9 0 0 0 9 9h7z"
                    fill="#2548bb"
                />
                <path d="M16 0h16v36H16z" fill="#b3b3c5" />
                <path
                    d="M32 0h7a9 9 0 0 1 9 9v18a9 9 0 0 1-9 9h-7z"
                    fill="#a83138"
                />
            </g>
            <path
                d="M16 0H9a9 9 0 0 0-9 9v18a9 9 0 0 0 9 9h7z"
                fill="#2f62f0"
            />
            <path d="M16 0h16v36H16z" fill="#fff" />
            <path
                d="M32 0h7a9 9 0 0 1 9 9v18a9 9 0 0 1-9 9h-7z"
                fill="#f0402f"
            />
        </>
    ),
    es: (
        <>
            <rect y="4" width="48" height="36" rx="9" fill="#a83138" />
            <path d="M0 9a9 9 0 0 1 9-9h30a9 9 0 0 1 9 9z" fill="#f0402f" />
            <path d="M0 9h48v18H0z" fill="#ffcb1f" />
            <path d="M0 27h48a9 9 0 0 1-9 9H9a9 9 0 0 1-9-9z" fill="#f0402f" />
            <rect x="11" y="13" width="8" height="10" rx="2.5" fill="#f0402f" />
        </>
    ),
    de: (
        <>
            <rect y="4" width="48" height="36" rx="9" fill="#b38f2d" />
            <path
                d="M0 12V9a9 9 0 0 1 9-9h30a9 9 0 0 1 9 9v3z"
                fill="#1d1d3a"
            />
            <path d="M0 12h48v12H0z" fill="#f0402f" />
            <path
                d="M0 24h48v3a9 9 0 0 1-9 9H9a9 9 0 0 1-9-9z"
                fill="#ffcb1f"
            />
        </>
    ),
};

export default function Flag({
    locale,
    className,
}: {
    locale: Locale;
    className?: string;
}) {
    return (
        <svg viewBox="0 0 48 40" className={className} aria-hidden="true">
            {FLAGS[locale]}
        </svg>
    );
}
