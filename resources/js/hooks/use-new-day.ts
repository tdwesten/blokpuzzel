import { router } from '@inertiajs/react';
import { useEffect } from 'react';
import { dateOfToday } from '@/lib/blokpuzzel/progress';

/** Gets the new puzzle when a screen that stayed open is looked at on another day. */
export function useNewDay(date: string, only: string[] = []): void {
    const props = only.join();

    useEffect(() => {
        const check = () => {
            if (!document.hidden && dateOfToday() !== date) {
                router.reload(props ? { only: props.split(',') } : {});
            }
        };

        document.addEventListener('visibilitychange', check);

        return () => document.removeEventListener('visibilitychange', check);
    }, [date, props]);
}
