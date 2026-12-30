import SoundButton from '@/components/blokpuzzel/game/sound-button';
import LanguageButton from '@/components/blokpuzzel/language-button';
import Logo from '@/components/blokpuzzel/logo';
import { cn } from '@/lib/utils';

/** The logo with sound and language next to it, on every screen in the same place. */
export default function Brand({
    isHome = false,
    hasLanguage = true,
    className,
}: {
    isHome?: boolean;
    /** Not during a game: another language is a new page. */
    hasLanguage?: boolean;
    className?: string;
}) {
    return (
        <div
            className={cn(
                'relative z-2 flex h-12 w-max flex-none items-center gap-4',
                className,
            )}
        >
            <Logo isHome={isHome} />
            <div className="flex gap-2">
                <SoundButton />
                {hasLanguage && <LanguageButton />}
            </div>
        </div>
    );
}
