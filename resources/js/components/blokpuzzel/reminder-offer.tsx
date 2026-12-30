import { Bell, BellRing, Download } from 'lucide-react';
import { useState } from 'react';
import BlockButton from '@/components/blokpuzzel/block-button';
import { t } from '@/lib/blokpuzzel/language';
import {
    install,
    toggleReminders,
    useReminders,
} from '@/lib/blokpuzzel/reminders';
import { cn } from '@/lib/utils';

/** Next to the logo on a phone a text hangs below the button. */
const panel =
    'narrow:absolute narrow:top-full narrow:right-0 narrow:mt-3 narrow:w-64 narrow:rounded-2xl narrow:bg-slot narrow:p-4 narrow:text-sm/4.5';

/** A notification for every new puzzle, and the app on this device. Shows only what is possible here. */
export default function ReminderOffer({
    className,
    buttonClassName,
    iconClassName = 'size-5',
    isShort = false,
}: {
    className?: string;
    buttonClassName?: string;
    iconClassName?: string;
    /** One word on a phone held upright, where it is next to the logo. */
    isShort?: boolean;
}) {
    const { support, isOn, isBusy, problem, canInstall } = useReminders();
    const [isExplained, setIsExplained] = useState(false);

    if (support === 'none' && !canInstall) {
        return null;
    }

    const Icon = isOn ? BellRing : Bell;
    const icon = <Icon className={cn('flex-none', iconClassName)} />;
    const button = cn(
        'h-auto min-h-[47px] py-1 text-base/5 whitespace-normal',
        buttonClassName,
    );

    return (
        <section aria-label={t.reminder.label} className={className}>
            {support === 'homeScreenFirst' && (
                <>
                    {isShort && (
                        <BlockButton
                            look="quiet"
                            size="sm"
                            aria-expanded={isExplained}
                            onClick={() => setIsExplained(!isExplained)}
                            icon={icon}
                            className={cn(button, 'hidden narrow:inline-flex')}
                        >
                            {t.reminder.short}
                        </BlockButton>
                    )}
                    <p
                        className={cn(
                            isShort && panel,
                            isShort && !isExplained && 'narrow:hidden',
                        )}
                    >
                        {t.reminder.homeScreen}
                    </p>
                </>
            )}
            {support === 'yes' && (
                <BlockButton
                    look="quiet"
                    size="sm"
                    busy={isBusy}
                    onClick={() => void toggleReminders()}
                    icon={icon}
                    className={button}
                >
                    <span
                        role="status"
                        className={cn(isShort && !isOn && 'narrow:hidden')}
                    >
                        {isOn ? t.reminder.on : t.reminder.offer}
                    </span>
                    {isShort && !isOn && (
                        <span className="hidden narrow:inline">
                            {t.reminder.short}
                        </span>
                    )}
                </BlockButton>
            )}
            {canInstall && (
                <BlockButton
                    look="quiet"
                    size="sm"
                    onClick={install}
                    icon={
                        <Download className={cn('flex-none', iconClassName)} />
                    }
                    className={cn(button, isOn && 'order-first')}
                >
                    {t.reminder.install}
                </BlockButton>
            )}
            {problem && (
                <p role="alert" className={cn(isShort && panel)}>
                    {problem === 'blocked'
                        ? t.reminder.blocked
                        : t.problems.failed}
                </p>
            )}
        </section>
    );
}
