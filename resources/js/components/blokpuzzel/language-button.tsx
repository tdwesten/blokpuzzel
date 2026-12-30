import { router } from '@inertiajs/react';
import { Check } from 'lucide-react';
import { useState } from 'react';
import BlockButton from '@/components/blokpuzzel/block-button';
import ConnectionLost from '@/components/blokpuzzel/connection-lost';
import Dots from '@/components/blokpuzzel/dots';
import Flag from '@/components/blokpuzzel/flag';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useConnection } from '@/hooks/use-connection';
import { LANGUAGES, localeNow, t } from '@/lib/blokpuzzel/language';
import type { Locale } from '@/lib/blokpuzzel/language';
import { language } from '@/routes';

const LOCALES = Object.keys(LANGUAGES) as Locale[];

/** White while the choice is open. */
export const flagButton = 'aria-expanded:bg-white';

/** One language in the panel. The flag jumps up when you point at it. */
export const languageRow = [
    '[--row-ink:#fff] [--row:transparent] over:[--row:var(--board)] pressed:[--row:var(--cell)]',
    'aria-checked:[--row-ink:var(--color-dark)]! aria-checked:[--row:#fff]!',
    'flex h-13 w-full cursor-pointer items-center gap-3.5 rounded-[14px] bg-(--row) py-0 pr-3.5 pl-3 text-left text-lg/6 font-bold text-(color:--row-ink) focus:bg-(--row) focus:text-(color:--row-ink)',
    '*:transition-[translate] *:duration-100 motion-reduce:*:transition-none over:[&>svg:first-of-type]:-translate-y-1 pressed:*:translate-y-0.5! focused:focus-line',
].join(' ');

export function LanguageName({
    locale,
    isChosen,
    isBusy = false,
}: {
    locale: Locale;
    isChosen: boolean;
    isBusy?: boolean;
}) {
    return (
        <>
            <Flag locale={locale} className="size-10 flex-none" />
            <span className="mr-auto">{LANGUAGES[locale]}</span>
            {isBusy && <Dots />}
            {isChosen && <Check className="size-6 text-current" />}
        </>
    );
}

/** The flag of the language that is on. Every language is there in its own words. */
export default function LanguageButton() {
    const { problem, watch } = useConnection();
    const [wanted, setWanted] = useState<Locale | null>(null);
    const now = localeNow();
    const isBusy = wanted !== null && !problem;

    const choose = (event: Event, locale: Locale) => {
        if (locale === now && !isBusy) {
            return;
        }

        // Open until the new page is there, or the text that it did not work.
        event.preventDefault();

        if (!isBusy) {
            setWanted(locale);
            router.post(language(), { locale }, watch);
        }
    };

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <BlockButton
                    look="quiet"
                    size="round"
                    aria-label={t.brand.languageNow(LANGUAGES[now])}
                    className={flagButton}
                    icon={<Flag locale={now} className="size-7" />}
                />
            </DropdownMenuTrigger>
            <DropdownMenuContent
                data-theme="night"
                align="start"
                sideOffset={16}
                collisionPadding={16}
                aria-label={t.brand.language}
                className="max-h-(--radix-dropdown-menu-content-available-height) w-62 overflow-y-auto rounded-[22px] border-0 bg-slot p-2 font-game text-white lip-6! motion-reduce:animate-none! max-sm:-mt-[3px] max-sm:w-[calc(100vw-32px)]"
            >
                <DropdownMenuRadioGroup
                    value={now}
                    className="flex flex-col max-sm:gap-1"
                >
                    {LOCALES.map((locale) => (
                        <DropdownMenuRadioItem
                            key={locale}
                            value={locale}
                            lang={locale}
                            onSelect={(event) => choose(event, locale)}
                            className={`${languageRow} max-sm:h-14 max-sm:gap-4 [&>span:first-child]:hidden`}
                        >
                            <LanguageName
                                locale={locale}
                                isChosen={locale === now}
                                isBusy={isBusy && locale === wanted}
                            />
                        </DropdownMenuRadioItem>
                    ))}
                </DropdownMenuRadioGroup>
                {problem && (
                    <ConnectionLost problem={problem} className="px-3 py-2" />
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
