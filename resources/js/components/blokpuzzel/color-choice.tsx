import { cva } from 'class-variance-authority';
import FaceBlock from '@/components/blokpuzzel/face-block';
import { FaceDrawing } from '@/components/blokpuzzel/face';
import Name from '@/components/blokpuzzel/name';
import { PieceShape } from '@/components/blokpuzzel/piece';
import { COLOR_NAMES } from '@/lib/blokpuzzel/palette';
import type { BlockColor, Card } from '@/lib/blokpuzzel/types';

const choiceVariants = cva(
    'relative block cursor-pointer transition-[translate] duration-100 has-checked:chosen-line motion-reduce:transition-none focused:focus-line',
    {
        variants: {
            look: {
                square: 'rounded-[14px] over:-translate-y-1.5 pressed:translate-y-1 pressed:*:lip-1',
                wide: 'rounded-2xl has-checked:outline-offset-4 over:-translate-y-1.5 pressed:translate-y-[5px] pressed:[--lip-size:1]',
            },
        },
    },
);

type Props = {
    color: BlockColor;
    isChosen: boolean;
    onChoose?: () => void;
    /** Square when you start a family, wide when you are new in one. */
    look: 'square' | 'wide';
    name?: string;
    'data-force'?: string;
};

/** A block in the color you can have. The wide one only smiles when you choose it. */
export default function ColorChoice({
    color,
    isChosen,
    onChoose,
    look,
    name = 'color',
    ...props
}: Props) {
    return (
        <label className={choiceVariants({ look })} {...props}>
            <input
                type="radio"
                name={name}
                value={color}
                checked={isChosen}
                onChange={() => onChoose?.()}
                aria-label={COLOR_NAMES[color]}
                className="absolute inset-0 size-full cursor-pointer opacity-0"
            />
            {look === 'square' ? (
                <FaceBlock color={color} size="choice" className="mb-0" />
            ) : (
                <svg
                    viewBox="3 1 194 96"
                    className="block h-auto w-full overflow-visible"
                    aria-hidden="true"
                >
                    <PieceShape
                        cells={[
                            [0, 0],
                            [0, 1],
                        ]}
                        color={color}
                        studs={[]}
                    />
                    <FaceDrawing
                        size="wide"
                        look={[-7, -4]}
                        mouth={isChosen ? 'smile' : 'none'}
                    />
                </svg>
            )}
        </label>
    );
}

/** Somebody else has this color already. */
export function TakenColor({ card }: { card: Card }) {
    return (
        <div
            role="img"
            aria-label={`${COLOR_NAMES[card.color]}, bezet door ${card.name}`}
            className="flex aspect-[194/96] items-center justify-center gap-2 rounded-[15px] bg-cell px-1 font-bold"
        >
            <FaceBlock color={card.color} size="menu" />
            <Name width={84} className="leading-tight">
                {card.name}
            </Name>
        </div>
    );
}
