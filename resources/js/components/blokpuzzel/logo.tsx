import { Link } from '@inertiajs/react';
import { Eye } from '@/components/blokpuzzel/face';
import { whenOffline } from '@/lib/blokpuzzel/offline';
import type { Point } from '@/lib/blokpuzzel/types';
import { cn } from '@/lib/utils';
import { home } from '@/routes';

const eye = {
    radius: 18,
    line: 7,
    pupil: 9,
    look: [4, -4] as Point,
    isFollowing: true,
};

function Mark({ isCompact = false }: { isCompact?: boolean }) {
    return (
        <>
            <svg
                viewBox="0 0 120 150"
                className="h-12 w-[39px] flex-none"
                aria-hidden="true"
            >
                <path
                    className="fill-block-red"
                    d="M22 8H70a30 30 0 0 1 30 30V42a30 30 0 0 1-30 30H46V100H8V22a14 14 0 0 1 14-14z"
                />
                <path
                    fill="#ab3037"
                    d="M100 32V42a30 30 0 0 1-30 30H46V62H70a30 30 0 0 0 30-30zM8 90H46V100H8z"
                />
                <path
                    className="fill-block-yellow"
                    d="M46 72H80a32 32 0 0 1 32 32V110a32 32 0 0 1-32 32H22a14 14 0 0 1-14-14V100H46z"
                />
                <path
                    fill="#d79a1c"
                    d="M8 118V128a14 14 0 0 0 14 14H80a32 32 0 0 0 32-32V100a32 32 0 0 1-32 32H22a14 14 0 0 1-14-14z"
                />
                <g
                    className="fill-none stroke-dark"
                    strokeWidth="8"
                    strokeLinejoin="round"
                >
                    <path d="M22 8H70a30 30 0 0 1 30 30V42a30 30 0 0 1-30 30H46V100H8V22a14 14 0 0 1 14-14z" />
                    <path d="M46 72H80a32 32 0 0 1 32 32V110a32 32 0 0 1-32 32H22a14 14 0 0 1-14-14V100H46z" />
                </g>
                <Eye {...eye} x={60} y={39} />
                <Eye {...eye} x={70} y={106} />
            </svg>
            <span
                aria-hidden="true"
                className={cn(isCompact && 'max-[430px]:portrait:hidden')}
            >
                Blok
                <br />
                puzzel
            </span>
        </>
    );
}

const looks =
    'flex w-max items-center gap-2 text-xl/5 font-extrabold tracking-title';

/** The logo leads to the first screen, except on that screen itself. */
export default function Logo({
    isHome = false,
    isCompact = false,
}: {
    isHome?: boolean;
    /** Only the B on a narrow phone, where buttons need the room. */
    isCompact?: boolean;
}) {
    return isHome ? (
        <div className={looks} role="img" aria-label="Blokpuzzel">
            <Mark />
        </div>
    ) : (
        <Link
            href={home()}
            onNetworkError={whenOffline(home.url())}
            aria-label="Blokpuzzel, naar het begin"
            className={cn(looks, 'rounded-lg focused:focus-line')}
        >
            <Mark isCompact={isCompact} />
        </Link>
    );
}
