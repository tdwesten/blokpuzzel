import { router } from '@inertiajs/react';
import { useSyncExternalStore } from 'react';
import { localeNow } from '@/lib/blokpuzzel/language';
import { dateOfToday } from '@/lib/blokpuzzel/progress';
import { destroy, store } from '@/routes/push';

/** What a browser gives when it can put the app on the device. */
type InstallPrompt = Event & { prompt: () => Promise<unknown> };

type Reminders = {
    /** Whether a notification is possible here, or first the home screen has to have the app. */
    support: 'none' | 'homeScreenFirst' | 'yes';
    isOn: boolean;
    isBusy: boolean;
    problem: 'blocked' | 'failed' | null;
    canInstall: boolean;
};

const WISH = 'blokpuzzel:seintje';
/** What the server heard last: for which player, at which address, on which day, in which language. */
const SENT = 'blokpuzzel:seintje-verstuurd';

let reminders: Reminders = {
    support: 'none',
    isOn: false,
    isBusy: false,
    problem: null,
    canInstall: false,
};
let publicKey: string | null = null;
let playerId: number | null = null;
let installPrompt: InstallPrompt | null = null;
const listeners = new Set<() => void>();

function change(to: Partial<Reminders>): void {
    reminders = { ...reminders, ...to };
    listeners.forEach((listener) => listener());
}

function remember(key: string, value: string | null): void {
    try {
        if (value === null) {
            localStorage.removeItem(key);
        } else {
            localStorage.setItem(key, value);
        }
    } catch {
        // Then the server hears it once more next time.
    }
}

function recall(key: string): string | null {
    try {
        return localStorage.getItem(key);
    } catch {
        return null;
    }
}

const isApp = (): boolean =>
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;

/** An iPad says it is a Mac, but a Mac has no touch screen. */
const isApple = (): boolean =>
    /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1);

function supportHere(): Reminders['support'] {
    if (!publicKey) {
        return 'none';
    }

    if (isApple() && !isApp()) {
        return 'homeScreenFirst';
    }

    return 'serviceWorker' in navigator &&
        'PushManager' in window &&
        'Notification' in window
        ? 'yes'
        : 'none';
}

const bytesOf = (key: string): Uint8Array<ArrayBuffer> =>
    Uint8Array.from(atob(key.replace(/-/g, '+').replace(/_/g, '/')), (letter) =>
        letter.charCodeAt(0),
    );

async function tellServer(
    { url, method }: { url: string; method: string },
    body: object,
): Promise<void> {
    const token = /(?:^|; )XSRF-TOKEN=([^;]*)/.exec(document.cookie)?.[1];
    const response = await fetch(url, {
        method: method.toUpperCase(),
        credentials: 'same-origin',
        headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            ...(token ? { 'X-XSRF-TOKEN': decodeURIComponent(token) } : {}),
        },
        body: JSON.stringify(body),
    });

    if (!response.ok) {
        throw new Error(`Reminders: ${response.status}`);
    }
}

/** The address of this device, for the key the server has now. */
async function subscribe(key: string): Promise<PushSubscription> {
    const { pushManager } = await navigator.serviceWorker.ready;
    const wanted = bytesOf(key);
    const known = await pushManager.getSubscription();

    if (known) {
        const used = known.options.applicationServerKey;
        const isSame =
            !used ||
            new Uint8Array(used).join() === new Uint8Array(wanted).join();

        if (isSame) {
            return known;
        }

        await known.unsubscribe();
    }

    return pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: wanted,
    });
}

async function send(subscription: PushSubscription): Promise<void> {
    const sent = [
        playerId ?? 'gast',
        dateOfToday(),
        localeNow(),
        subscription.endpoint,
    ];

    if (recall(SENT) !== sent.join(' ')) {
        await tellServer(store(), subscription.toJSON());
        remember(SENT, sent.join(' '));
    }
}

/** At the start and after a change of player. Never asks anything. */
async function checkIn(): Promise<void> {
    if (reminders.isBusy || reminders.support !== 'yes' || !publicKey) {
        return;
    }

    if (Notification.permission !== 'granted' || recall(WISH) !== 'aan') {
        change({ isOn: false });

        return;
    }

    try {
        const subscription = await subscribe(publicKey);

        change({ isOn: true });
        await send(subscription);
    } catch {
        // Next time better.
    }
}

/** Checks run one after another, so the last player is the one the server remembers. */
let checking = Promise.resolve();

const checkSoon = (): void => {
    checking = checking.then(checkIn);
};

async function turnOn(key: string): Promise<void> {
    const permission = await Notification.requestPermission();

    if (permission !== 'granted') {
        // Closing the question is no answer, so nothing to explain.
        change({ problem: permission === 'denied' ? 'blocked' : null });

        return;
    }

    remember(SENT, null);
    await send(await subscribe(key));
    remember(WISH, 'aan');
    change({ isOn: true });
}

async function turnOff(): Promise<void> {
    const { pushManager } = await navigator.serviceWorker.ready;
    const subscription = await pushManager.getSubscription();

    remember(WISH, null);
    remember(SENT, null);
    change({ isOn: false });

    if (subscription) {
        await subscription.unsubscribe();
        await tellServer(destroy(), { endpoint: subscription.endpoint });
    }
}

/** Only after a tap: this is where the browser asks for permission. */
export async function toggleReminders(): Promise<void> {
    if (reminders.isBusy || !publicKey) {
        return;
    }

    const wasOn = reminders.isOn;

    change({ isBusy: true, problem: null });

    try {
        await (wasOn ? turnOff() : turnOn(publicKey));
    } catch {
        // Once unsubscribed nothing comes in anymore, whatever the server knows.
        change({ problem: wasOn ? null : 'failed' });
    } finally {
        change({ isBusy: false });
    }
}

export function install(): void {
    void installPrompt?.prompt().catch(() => {});
    installPrompt = null;
    change({ canInstall: false });
}

/** Once, when the app starts. */
export function prepareReminders(): void {
    // Not while developing: the service worker would keep old files.
    if (!import.meta.env.PROD) {
        return;
    }

    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('/sw.js').catch(() => {});
    }

    window.addEventListener('beforeinstallprompt', (event) => {
        event.preventDefault();
        installPrompt = event as InstallPrompt;
        change({ canInstall: true });
    });
    window.addEventListener('appinstalled', () => {
        installPrompt = null;
        change({ canInstall: false });
    });

    router.on('navigate', ({ detail: { page } }) => {
        const { pushPublicKey, player } = page.props as {
            pushPublicKey?: string | null;
            player?: { id: number } | null;
        };

        publicKey = pushPublicKey ?? null;
        change({ support: supportHere() });

        // Screens without this prop do not know who plays.
        if (player !== undefined) {
            playerId = player?.id ?? null;
            checkSoon();
        }
    });
}

export function useReminders(): Reminders {
    return useSyncExternalStore(
        (listener) => {
            listeners.add(listener);

            return () => listeners.delete(listener);
        },
        () => reminders,
        () => reminders,
    );
}
