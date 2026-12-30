import type { ReactNode } from 'react';
import { FaceDrawing } from '@/components/blokpuzzel/face';
import type { Mouth } from '@/components/blokpuzzel/face';
import { BoardShape } from '@/components/blokpuzzel/figure';
import { PieceShape } from '@/components/blokpuzzel/piece';
import { inset, outline } from '@/lib/blokpuzzel/shape';
import { fitName } from '@/lib/blokpuzzel/text';
import type { BlockColor, Cell, Point } from '@/lib/blokpuzzel/types';
import { cn } from '@/lib/utils';

/** One place in the house. All positions are in hundredths of a cell. */
export type HousePlace = {
    cells: Cell[];
    /** Top left of the two cells with the big face. */
    face: Point;
    /** Middle of the name, and how wide it may be. */
    name: { x: number; y: number; width: number };
    look: Point;
    mouth?: Mouth;
};

const NARROW = 84;
const WIDE = 170;

/** The six places, in the order in which people join. */
export const HOUSE_PLACES: HousePlace[] = [
    {
        cells: [
            [1, 1],
            [1, 2],
            [2, 0],
            [2, 1],
        ],
        face: [100, 100],
        name: { x: 100, y: 250, width: WIDE },
        look: [9, 4],
    },
    {
        cells: [
            [0, 2],
            [0, 3],
            [1, 3],
        ],
        face: [200, 0],
        name: { x: 350, y: 150, width: NARROW },
        look: [5, 8],
        mouth: 'open',
    },
    {
        cells: [
            [2, 2],
            [2, 3],
            [3, 3],
        ],
        face: [200, 200],
        name: { x: 350, y: 350, width: NARROW },
        look: [10, 0],
        mouth: 'grin',
    },
    {
        cells: [
            [3, 1],
            [3, 2],
            [4, 1],
            [4, 2],
        ],
        face: [100, 300],
        name: { x: 200, y: 440, width: WIDE },
        look: [9, -5],
    },
    {
        cells: [
            [2, 4],
            [2, 5],
            [1, 4],
        ],
        face: [400, 200],
        name: { x: 450, y: 156, width: NARROW },
        look: [-9, 2],
    },
    {
        cells: [
            [4, 3],
            [4, 4],
            [3, 4],
        ],
        face: [300, 400],
        name: { x: 450, y: 356, width: NARROW },
        look: [-9, -4],
    },
];

const HOUSE_CELLS = HOUSE_PLACES.flatMap(({ cells }) => cells);

function NameText({ name, at }: { name: string; at: HousePlace['name'] }) {
    const { lines, size } = fitName(name, at.width, [24, 14]);
    const height = size > 14 ? 26 : Math.max(size * 1.28, 9);
    /** One line alone sits a little lower than the middle of two. */
    const y = at.y + (lines.length === 1 && size > 14 ? 4 : 0);

    return lines.map((line, index) => (
        <text
            key={line + index}
            x={at.x}
            y={y + (index - (lines.length - 1) / 2) * height}
            textAnchor="middle"
            fontSize={size}
            className="fill-dark font-extrabold"
        >
            {line}
        </text>
    ));
}

type BlockProps = {
    place: HousePlace;
    color: BlockColor;
    name: string;
    label: string;
    viewBox?: string;
    onClick?: () => void;
    busy?: boolean;
    disabled?: boolean;
    /** Hangs above its place until you join. */
    isFloating?: boolean;
    'data-force'?: string;
};

/** Somebody in the house with a big face. Tap it to say that it is you. */
export function HouseBlock({
    place,
    color,
    name,
    label,
    viewBox = '0 0 600 500',
    onClick,
    busy,
    disabled,
    isFloating = false,
    ...props
}: BlockProps) {
    const drawing = (
        <svg
            viewBox={viewBox}
            className="block size-full overflow-visible"
            aria-hidden="true"
        >
            {isFloating && (
                <path
                    d={outline(place.cells, {
                        ...inset(21),
                        top: 19,
                        bottom: 29,
                    })}
                    transform="translate(5 3)"
                    className="fill-shade stroke-shade"
                    strokeWidth="36"
                    strokeLinejoin="round"
                    opacity=".4"
                />
            )}
            <g transform={isFloating ? 'translate(24 -26)' : undefined}>
                <PieceShape
                    cells={place.cells}
                    color={color}
                    studs={[]}
                    ring={{ width: [50, 43], gap: 'fill-slot stroke-slot' }}
                />
                <g transform={`translate(${place.face.join(' ')})`}>
                    <FaceDrawing
                        size="wide"
                        look={place.look}
                        mouth={place.mouth}
                    />
                </g>
                <NameText name={name} at={place.name} />
            </g>
        </svg>
    );

    if (!onClick) {
        return (
            <div
                role="img"
                aria-label={label}
                className="pointer-events-none absolute inset-0"
            >
                {drawing}
            </div>
        );
    }

    return (
        <button
            type="button"
            aria-label={label}
            aria-busy={busy || undefined}
            disabled={disabled}
            onClick={busy ? undefined : onClick}
            className={cn(
                'pointer-events-none absolute inset-0 transition-[translate] duration-150 outline-none motion-reduce:transition-none [&_path]:pointer-events-auto [&_path]:cursor-pointer',
                'aria-busy:translate-y-[5px] aria-busy:[--lip-size:1] over:-translate-y-1.5 pressed:translate-y-[5px] pressed:[--lip-size:1]',
            )}
            {...props}
        >
            {drawing}
        </button>
    );
}

/** Somebody in the house with a small face, and their name in the cell next to it. */
export function HouseGuest({
    place,
    color,
    name,
    note,
    isDropping,
}: {
    place: HousePlace;
    color: BlockColor;
    name: string;
    note?: string;
    isDropping: boolean;
}) {
    const column = place.face[0] / 100;
    const row = place.face[1] / 100;
    const studs = place.cells.filter(
        ([y, x]) => y !== row || (x !== column && x !== column + 1),
    );
    const { lines, size } = fitName(name, NARROW, [21, 13.5]);
    const height = size * (size > 14 ? 1.09 : 1.28);
    const noteHeight = note ? 17.3 : 0;
    const top = 44.7 - (lines.length * height + noteHeight) / 2;

    return (
        <div
            role="img"
            aria-label={note ? `${name}, ${note}` : name}
            className={cn(
                'absolute inset-0',
                isDropping && 'motion-safe:animate-drop',
            )}
        >
            <svg
                viewBox="0 0 600 500"
                className="block size-full overflow-visible"
                aria-hidden="true"
            >
                <PieceShape cells={place.cells} color={color} studs={studs} />
                <g
                    transform={`translate(${place.face[0] + 9.6} ${place.face[1] + 4.3}) scale(.808)`}
                >
                    <FaceDrawing />
                </g>
                <g
                    transform={`translate(${place.face[0] + 150} ${place.face[1] + top})`}
                    textAnchor="middle"
                    className="fill-dark"
                >
                    {lines.map((line, index) => (
                        <text
                            key={line + index}
                            y={(index + 0.5) * height + size * 0.35}
                            fontSize={size}
                            className="font-extrabold"
                        >
                            {line}
                        </text>
                    ))}
                    {note && (
                        <text
                            y={
                                lines.length * height +
                                noteHeight / 2 +
                                13.5 * 0.35
                            }
                            fontSize="13.5"
                        >
                            {note}
                        </text>
                    )}
                </g>
            </svg>
        </div>
    );
}

/** The house of the family, with room for six. */
export default function House({
    taken,
    children,
    className,
}: {
    /** How many places have somebody in them. */
    taken: number;
    children: ReactNode;
    className?: string;
}) {
    return (
        <div className={cn('relative aspect-6/5 w-full', className)}>
            <svg
                viewBox="0 0 600 500"
                className="block size-full overflow-visible"
                aria-hidden="true"
            >
                <BoardShape
                    cells={HOUSE_CELLS}
                    hollows={HOUSE_PLACES.slice(taken).flatMap(
                        ({ cells }) => cells,
                    )}
                />
            </svg>
            {children}
        </div>
    );
}
