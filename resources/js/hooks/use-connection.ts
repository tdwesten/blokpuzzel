import { useState } from 'react';

/** No internet, or a server that could not do it. */
export type Problem = 'offline' | 'failed';

/** The token of the form is too old. */
export const SESSION_EXPIRED = 419;

/** Whether the last request got lost on its way. Give `watch` along with every request. */
export function useConnection() {
    const [problem, setProblem] = useState<Problem | null>(null);

    return {
        problem,
        watch: {
            onBefore: () => setProblem(null),
            onNetworkError: () => {
                setProblem('offline');

                // Handled here, so it is not an error of the app.
                return false;
            },
            /** What was filled in would be gone with the page for an error. */
            onHttpException: ({ status }: { status: number }) => {
                if (status !== SESSION_EXPIRED && status < 500) {
                    return undefined;
                }

                if (status === SESSION_EXPIRED) {
                    renewSession();
                }

                setProblem('failed');

                return false;
            },
        },
    };
}

/** Any page gives a new token, so the next try works. */
export function renewSession(): void {
    void fetch(window.location.href, { credentials: 'same-origin' }).catch(
        () => {},
    );
}
