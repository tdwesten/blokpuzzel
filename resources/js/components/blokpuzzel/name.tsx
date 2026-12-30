import { fitName } from '@/lib/blokpuzzel/text';
import { cn } from '@/lib/utils';

type Props = {
    children: string;
    /** The room for one line, in pixels. */
    width: number;
    /** The letter sizes to try, from big to small. */
    sizes?: number[];
    className?: string;
};

/** A name that always fits: on two lines, or in smaller letters. */
export default function Name({
    children,
    width,
    sizes = [18, 14],
    className,
}: Props) {
    const { lines, size } = fitName(children, width, sizes);

    return (
        <span className={cn('block', className)} style={{ fontSize: size }}>
            {lines.map((line, index) => (
                <span key={line + index} className="block whitespace-nowrap">
                    {line}
                    {index < lines.length - 1 && !line.endsWith('-') && ' '}
                </span>
            ))}
        </span>
    );
}
