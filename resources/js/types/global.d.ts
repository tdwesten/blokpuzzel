import type { Locale } from '@/lib/blokpuzzel/language';
import type { Auth } from '@/types/auth';

declare module 'react' {
    interface InputHTMLAttributes<T> {
        passwordrules?: string;
    }
}

declare module '@inertiajs/core' {
    export interface InertiaConfig {
        sharedPageProps: {
            name: string;
            auth: Auth;
            locale: Locale;
            pushPublicKey: string | null;
            sidebarOpen: boolean;
            [key: string]: unknown;
        };
    }
}
