import { useState } from 'react';

/** Whether the last request got lost on its way. Give `watch` along with every request. */
export function useConnection() {
    const [isLost, setIsLost] = useState(false);

    return {
        isLost,
        watch: {
            onBefore: () => setIsLost(false),
            onNetworkError: () => {
                setIsLost(true);

                // Handled here, so it is not an error of the app.
                return false;
            },
        },
    };
}
