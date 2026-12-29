import { Bell, BellRing, Download } from 'lucide-react';
import BlockButton from '@/components/blokpuzzel/block-button';
import {
    install,
    toggleReminders,
    useReminders,
} from '@/lib/blokpuzzel/reminders';
import { cn } from '@/lib/utils';

const PROBLEMS = {
    blocked:
        'Je browser houdt meldingen tegen. Zet ze aan bij de instellingen van deze site.',
    failed: 'Het lukte niet. Probeer het nog eens.',
};

/** A notification for every new puzzle, and the app on this device. Shows only what is possible here. */
export default function ReminderOffer({
    className,
    buttonClassName,
    iconClassName = 'size-5',
}: {
    className?: string;
    buttonClassName?: string;
    iconClassName?: string;
}) {
    const { support, isOn, isBusy, problem, canInstall } = useReminders();

    if (support === 'none' && !canInstall) {
        return null;
    }

    const Icon = isOn ? BellRing : Bell;
    const button = cn(
        'h-auto min-h-[47px] py-1 text-base/5 whitespace-normal',
        buttonClassName,
    );

    return (
        <section aria-label="Seintjes" className={className}>
            {support === 'homeScreenFirst' && (
                <p>
                    Zet Blokpuzzel op je beginscherm: tik op Deel en dan op Zet
                    op beginscherm.
                </p>
            )}
            {support === 'yes' && (
                <BlockButton
                    look="quiet"
                    size="sm"
                    busy={isBusy}
                    onClick={() => void toggleReminders()}
                    icon={<Icon className={cn('flex-none', iconClassName)} />}
                    className={button}
                >
                    <span role="status">
                        {isOn
                            ? 'Seintje staat aan'
                            : 'Seintje bij een nieuwe puzzel'}
                    </span>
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
                    Installeer Blokpuzzel
                </BlockButton>
            )}
            {problem && <p role="alert">{PROBLEMS[problem]}</p>}
        </section>
    );
}
