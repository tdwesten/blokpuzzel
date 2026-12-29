import { useCallback, useState } from 'react';

export type ElementSize = { width: number; height: number; gap: number };

/** The inner size of an element and the gap between its children, kept up to date. */
export function useElementSize(): [
    ElementSize,
    (element: HTMLElement | null) => (() => void) | undefined,
] {
    const [size, setSize] = useState<ElementSize>({
        width: 0,
        height: 0,
        gap: 0,
    });

    const ref = useCallback((element: HTMLElement | null) => {
        if (!element) {
            return undefined;
        }

        const measure = () => {
            const next = {
                width: element.clientWidth,
                height: element.clientHeight,
                gap: parseFloat(getComputedStyle(element).columnGap) || 0,
            };

            setSize((size) =>
                size.width === next.width &&
                size.height === next.height &&
                size.gap === next.gap
                    ? size
                    : next,
            );
        };
        const observer = new ResizeObserver(measure);

        measure();
        observer.observe(element);

        return () => observer.disconnect();
    }, []);

    return [size, ref];
}
