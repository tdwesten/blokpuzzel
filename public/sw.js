/*
 * Notifications, and something friendly to see without internet.
 * Only the hashed files of the build are kept: pages and answers of the app hold family names.
 */
const CACHE = 'blokpuzzel-2';
const OFFLINE = '/offline.html';
const MOST_FILES = 150;

/** For a push without a text of its own. */
const TITLES = {
    nl: 'De puzzel van vandaag staat klaar',
    en: 'Today’s puzzle is ready',
    fr: 'Le puzzle du jour est prêt',
    es: 'Ya está el puzle de hoy',
    de: 'Das Puzzle von heute ist da',
};

/** The language the app had last, or else that of the browser. */
async function localeHere() {
    const last = await self.cookieStore
        ?.get('blokpuzzel_shown_language')
        .catch(() => null);

    return (
        [
            last?.value,
            ...self.navigator.languages.map((language) => language.slice(0, 2)),
        ].find((locale) => locale in TITLES) ?? 'en'
    );
}

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches
            .open(CACHE)
            .then((cache) =>
                cache.add(new Request(OFFLINE, { cache: 'reload' })),
            )
            .then(() => self.skipWaiting()),
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches
            .keys()
            .then((names) =>
                Promise.all(
                    names
                        .filter((name) => name !== CACHE)
                        .map((name) => caches.delete(name)),
                ),
            )
            .then(() => self.clients.claim()),
    );
});

async function fromBuild(request) {
    const cache = await caches.open(CACHE);
    const known = await cache.match(request);

    if (known) {
        return known;
    }

    const response = await fetch(request);

    if (response.ok && response.type === 'basic') {
        await cache.put(request, response.clone());

        // Files of older builds go, the oldest first.
        const files = (await cache.keys()).filter(
            ({ url }) => !url.endsWith(OFFLINE),
        );
        await Promise.all(
            files
                .slice(0, Math.max(0, files.length - MOST_FILES))
                .map((file) => cache.delete(file)),
        );
    }

    return response;
}

self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);

    if (request.method !== 'GET' || url.origin !== self.location.origin) {
        return;
    }

    if (url.pathname.startsWith('/build/assets/')) {
        event.respondWith(fromBuild(request));
    } else if (request.mode === 'navigate') {
        event.respondWith(
            fetch(request).catch(
                async () => (await caches.match(OFFLINE)) ?? Response.error(),
            ),
        );
    }
});

self.addEventListener('push', (event) => {
    let message = {};

    try {
        message = event.data?.json() ?? {};
    } catch {
        // Then the general text below: a browser wants to see a notification for every push.
    }

    event.waitUntil(
        (async () => {
            const locale = message.lang ?? (await localeHere());

            await self.registration.showNotification(
                message.title ?? TITLES[locale] ?? TITLES.en,
                {
                    body: message.body ?? '',
                    tag: message.tag,
                    lang: locale,
                    icon: '/icons/192.png',
                    badge: '/icons/badge.png',
                    data: { url: message.url ?? '/spelen' },
                },
            );
        })(),
    );
});

self.addEventListener('notificationclick', (event) => {
    event.notification.close();

    const wanted = new URL(
        event.notification.data?.url ?? '/spelen',
        self.location.origin,
    );
    const url =
        wanted.origin === self.location.origin
            ? wanted
            : new URL('/spelen', self.location.origin);

    event.waitUntil(
        (async () => {
            const windows = await self.clients.matchAll({
                type: 'window',
                includeUncontrolled: true,
            });
            const open =
                windows.find(
                    (client) => new URL(client.url).pathname === url.pathname,
                ) ?? windows[0];

            if (!open) {
                await self.clients.openWindow(url.href);

                return;
            }

            await open.focus();

            if (new URL(open.url).pathname !== url.pathname) {
                await open
                    .navigate(url.href)
                    .catch(() => self.clients.openWindow(url.href));
            }
        })(),
    );
});

/** The browser gave this device another address: tell the server, which knows the player from the cookie. */
self.addEventListener('pushsubscriptionchange', (event) => {
    const send = (method, body) =>
        fetch('/meldingen', {
            method,
            credentials: 'same-origin',
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
            },
            body: JSON.stringify(body),
        });

    event.waitUntil(
        (async () => {
            const old = event.oldSubscription;
            const fresh =
                event.newSubscription ??
                (old &&
                    (await self.registration.pushManager.subscribe({
                        userVisibleOnly: true,
                        applicationServerKey: old.options.applicationServerKey,
                    })));

            if (fresh) {
                await send('POST', fresh.toJSON());
            }

            if (old && old.endpoint !== fresh?.endpoint) {
                await send('DELETE', { endpoint: old.endpoint });
            }
        })(),
    );
});
