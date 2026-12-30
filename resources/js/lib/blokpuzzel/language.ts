import type { Texts } from '@/lang/nl';

/** Every language in its own words, for parents who do not read the one that is on. */
export const LANGUAGES = {
    nl: 'Nederlands',
    en: 'English',
    fr: 'Français',
    es: 'Español',
    de: 'Deutsch',
};

export type Locale = keyof typeof LANGUAGES;

const DICTIONARIES: Record<Locale, () => Promise<{ default: Texts }>> = {
    nl: () => import('@/lang/nl'),
    en: () => import('@/lang/en'),
    fr: () => import('@/lang/fr'),
    es: () => import('@/lang/es'),
    de: () => import('@/lang/de'),
};

/** All texts in the language of the page. Filled before the first screen is drawn. */
export const t = {} as Texts;

let current: Locale = 'nl';
let loading: Promise<void> | undefined;

export const localeNow = (): Locale => current;

/**
 * For public/offline.html and public/sw.js, which have no server to ask. They cannot read the cookie
 * of the server itself.
 */
const rememberForOffline = (locale: Locale): void => {
    document.cookie = `blokpuzzel_shown_language=${locale}; path=/; max-age=31536000; samesite=lax`;
};

/** The server picks the language, see app/Http/Middleware/SetLocale.php. */
export async function loadLanguage(locale: Locale, url: string): Promise<void> {
    if (loading && locale !== current) {
        // Chosen in another tab. The document has to follow as well, so this needs a new page.
        window.location.assign(url);

        // Never done: the old page stays until the new one is there.
        return new Promise(() => {});
    }

    loading ??= DICTIONARIES[locale]().then(({ default: texts }) => {
        current = locale;
        Object.assign(t, texts);
        rememberForOffline(locale);
    });

    await loading;
}
