import { useCallback } from 'react';
import type { Point } from '@/lib/blokpuzzel/types';

type Pupil = {
    /** How far the pupil can go from the middle of the eye, in units of the drawing. */
    room: number;
    /** Where it rests, from the middle of the eye. */
    rest: Point;
};

/** A finger that lets go is looked after for a moment. */
const LOOK_AFTER = 600;

const pupils = new Map<SVGCircleElement, Pupil>();
let pointer: Point | null = null;
let frame = 0;
let timer: ReturnType<typeof setTimeout> | undefined;
let listening: AbortController | null = null;

const isStill = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** First measures all eyes and then moves them, so the page is laid out once. */
function aim(): void {
    frame = 0;

    const target = isStill() ? null : pointer;
    const moves = [...pupils].map(([element, { room, rest }]) => {
        const eye = element.previousElementSibling?.getBoundingClientRect();

        if (!target) {
            return { element, transform: '' };
        }

        if (!eye?.width) {
            return null;
        }

        const x = target[0] - (eye.left + eye.width / 2);
        const y = target[1] - (eye.top + eye.height / 2);
        const distance = Math.hypot(x, y);
        // One eye away it is nearly at the edge; right above the eye it is in the middle.
        const far = room * 0.95 * (1 - Math.exp((-4 * distance) / eye.width));
        const [toX, toY] = distance
            ? [(x / distance) * far, (y / distance) * far]
            : [0, 0];

        return {
            element,
            transform: `translate(${(toX - rest[0]).toFixed(2)}px, ${(toY - rest[1]).toFixed(2)}px)`,
        };
    });

    moves.forEach((move) => {
        if (move) {
            move.element.style.transform = move.transform;
        }
    });
}

function aimSoon(): void {
    frame ||= requestAnimationFrame(aim);
}

function lookAt(point: Point | null): void {
    clearTimeout(timer);

    if (point || pointer) {
        pointer = point;
        aimSoon();
    }
}

function onPointer(event: PointerEvent): void {
    const isTouch = event.pointerType === 'touch';

    if (isTouch && /up|cancel/.test(event.type)) {
        clearTimeout(timer);
        timer = setTimeout(() => lookAt(null), LOOK_AFTER);
    } else {
        lookAt([event.clientX, event.clientY]);
    }
}

/** The eyes themselves move too: when the page scrolls, or after a hop of the figure. */
function onShift(): void {
    if (pointer) {
        aimSoon();
    }
}

function listen(): void {
    listening = new AbortController();

    const options = { signal: listening.signal, passive: true, capture: true };

    ['pointermove', 'pointerdown', 'pointerup', 'pointercancel'].forEach(
        (type) =>
            window.addEventListener(
                type,
                (event) => onPointer(event as PointerEvent),
                options,
            ),
    );
    ['scroll', 'resize', 'animationend'].forEach((type) =>
        window.addEventListener(type, onShift, options),
    );
    document.documentElement.addEventListener(
        'mouseleave',
        () => lookAt(null),
        { signal: listening.signal },
    );
}

function stopListening(): void {
    listening?.abort();
    listening = null;
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    frame = 0;
    pointer = null;
}

/**
 * Makes a pupil look at the mouse, or at the finger while it touches the screen. Without a pointer it
 * rests where it is drawn. All eyes on the page share the listeners, and React does not render for it.
 * The pupil has to follow the white of its eye in the drawing.
 */
export function useGaze(room: number, [restX, restY]: Point) {
    return useCallback(
        (element: SVGCircleElement | null) => {
            if (!element) {
                return undefined;
            }

            pupils.set(element, { room, rest: [restX, restY] });

            if (!listening) {
                listen();
            }

            onShift();

            return () => {
                pupils.delete(element);

                if (pupils.size === 0) {
                    stopListening();
                }
            };
        },
        [room, restX, restY],
    );
}
