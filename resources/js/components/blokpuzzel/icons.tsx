import { blockStyle } from '@/lib/blokpuzzel/palette';
import type { BlockColor } from '@/lib/blokpuzzel/types';
import { cn } from '@/lib/utils';

type IconProps = { className?: string };

const CROWN = 'M25 25H75V125H175V225H325V25H375V225H525V125H625V25H675V475H25Z';

/** For the highest tower. */
export function Crown({ className }: IconProps) {
    return (
        <svg
            viewBox="0 0 700 545"
            className={cn('overflow-visible', className)}
            style={blockStyle('yellow')}
            aria-hidden="true"
        >
            <path
                d={CROWN}
                transform="translate(0 45)"
                className="fill-lip stroke-lip"
                strokeWidth="50"
                strokeLinejoin="round"
            />
            <path
                d={CROWN}
                className="fill-block stroke-block"
                strokeWidth="50"
                strokeLinejoin="round"
            />
            <g className="fill-dark">
                <circle cx="230" cy="320" r="48" />
                <circle cx="470" cy="320" r="48" />
            </g>
        </svg>
    );
}

/** The puzzle of the day. */
export function CalendarIcon({ day, className }: IconProps & { day: number }) {
    return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
            <rect
                x="4"
                y="8"
                width="92"
                height="90"
                rx="22"
                className="fill-cell"
            />
            <path
                d="M12 38h76v34a18 18 0 0 1-18 18H30a18 18 0 0 1-18-18z"
                className="fill-white"
            />
            <path
                d="M12 38v-4a18 18 0 0 1 18-18h40a18 18 0 0 1 18 18v4z"
                className="fill-block-red"
            />
            <text
                x="50"
                y="80"
                textAnchor="middle"
                className="fill-dark font-game text-[42px] font-extrabold tracking-normal"
            >
                {day}
            </text>
        </svg>
    );
}

const TOWERS: BlockColor[] = ['yellow', 'pink', 'orange'];

/** The towers of the family. */
export function TowersIcon({ className }: IconProps) {
    return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
            {TOWERS.map((color, tower) => (
                <g key={color} fill={`var(--color-block-${color})`}>
                    {[0, 1, 2].slice(tower).map((row) => (
                        <rect
                            key={row}
                            x={4 + tower * 32}
                            y={6 + row * 31}
                            width="28"
                            height="28"
                            rx="7"
                        />
                    ))}
                </g>
            ))}
        </svg>
    );
}

/** Four blocks that light up in turn: being checked. */
export function CheckingIcon({ className }: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            className={cn('fill-current', className)}
            aria-hidden="true"
        >
            {[
                'opacity-100',
                'opacity-65 [animation-delay:-.9s]',
                'opacity-40 [animation-delay:-.6s]',
                'opacity-25 [animation-delay:-.3s]',
            ].map((light, index) => (
                <rect
                    key={light}
                    x={index === 1 || index === 2 ? 13 : 2}
                    y={index > 1 ? 13 : 2}
                    width="9"
                    height="9"
                    rx="2.5"
                    className={cn('motion-safe:animate-light-up', light)}
                />
            ))}
        </svg>
    );
}
