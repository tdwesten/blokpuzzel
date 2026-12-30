import { createInertiaApp } from '@inertiajs/react';
import type { ResolvedComponent } from '@inertiajs/react';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { initializeTheme } from '@/hooks/use-appearance';
import { loadLanguage } from '@/lib/blokpuzzel/language';
import type { Locale } from '@/lib/blokpuzzel/language';
import { prepareReminders } from '@/lib/blokpuzzel/reminders';
import { prepareSounds } from '@/lib/blokpuzzel/sounds';
import AppLayout from '@/layouts/app-layout';
import AuthLayout from '@/layouts/auth-layout';
import SettingsLayout from '@/layouts/settings/layout';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

const pages = import.meta.glob<{ default: ResolvedComponent }>(
    './pages/**/*.tsx',
);

// Before the first page, because it wants to hear about that one.
prepareReminders();

void createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    /** A screen waits for the texts in its language. */
    resolve: async (name, page) => {
        const [component] = await Promise.all([
            pages[`./pages/${name}.tsx`](),
            loadLanguage(
                (page?.props.locale as Locale | undefined) ?? 'nl',
                page?.url ?? '/',
            ),
        ]);

        return component.default;
    },
    layout: (name) => {
        switch (true) {
            case ['home', 'play', 'components'].includes(name):
            case name.startsWith('family/'):
                return null;
            case name.startsWith('auth/'):
                return AuthLayout;
            case name.startsWith('settings/'):
                return [AppLayout, SettingsLayout];
            default:
                return AppLayout;
        }
    },
    strictMode: true,
    withApp(app) {
        return (
            <TooltipProvider delayDuration={0}>
                {app}
                <Toaster />
            </TooltipProvider>
        );
    },
    progress: {
        color: '#4B5563',
    },
});

// This will set light / dark mode on load...
initializeTheme();
prepareSounds();
