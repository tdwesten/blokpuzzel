import { router } from '@inertiajs/react';
import { useEffect } from 'react';
import { finished as finishedRoute } from '@/routes/play';

/**
 * Tells the server what a player finished on this device and it does not know yet.
 * If that fails, it tries again when the connection is back or the screen is looked at.
 */
export function useSyncProgress(
    playerId: number | null,
    finishedHere: string[],
    knownToServer: string[],
): void {
    const missing = finishedHere
        .filter((id) => !knownToServer.includes(id))
        .join();

    useEffect(() => {
        if (playerId === null || missing === '') {
            return;
        }

        const send = () => {
            if (document.hidden) {
                return;
            }

            router.post(
                finishedRoute(),
                { finished: missing.split(',') },
                {
                    async: true,
                    preserveState: true,
                    preserveScroll: true,
                    showProgress: false,
                    // The block is safe on this device, so no error in the middle of a game.
                    onHttpException: () => false,
                    onNetworkError: () => false,
                },
            );
        };

        send();
        window.addEventListener('online', send);
        document.addEventListener('visibilitychange', send);

        return () => {
            window.removeEventListener('online', send);
            document.removeEventListener('visibilitychange', send);
        };
    }, [playerId, missing]);
}
