import { cva } from 'class-variance-authority';
import type { VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import Face from '@/components/blokpuzzel/face';
import { blockStyle } from '@/lib/blokpuzzel/palette';
import type { BlockColor } from '@/lib/blokpuzzel/types';
import { cn } from '@/lib/utils';

const faceBlockVariants = cva('grid flex-none place-items-center bg-block', {
    variants: {
        size: {
            menu: 'mb-1 h-11 w-12 rounded-[14px] lip-5 [&>svg]:size-10.5',
            tower: 'mb-[5px] h-[55px] w-15 rounded-2xl lip-5 [&>svg]:size-13',
            choice: 'mb-[5px] h-[62px] w-full rounded-[14px] lip-5 [&>svg]:size-14',
            cheering: 'mb-[7px] h-20 w-22 rounded-[22px] lip-7 [&>svg]:size-19',
            winner: 'mb-[9px] h-31 w-34 rounded-[30px] lip-9 [&>svg]:size-[118px]',
        },
    },
    defaultVariants: { size: 'tower' },
});

type Props = VariantProps<typeof faceBlockVariants> &
    Pick<ComponentProps<typeof Face>, 'mouth' | 'look'> & {
        color: BlockColor;
        className?: string;
    };

/** Somebody in the family: a block in their own color with a face, no photo. */
export default function FaceBlock({
    color,
    size,
    className,
    mouth,
    look,
}: Props) {
    return (
        <span
            className={cn(faceBlockVariants({ size }), className)}
            style={blockStyle(color)}
        >
            <Face mouth={mouth} look={look} />
        </span>
    );
}
