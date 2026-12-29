import { cn } from '@/lib/utils';

/** Next to the button that did not work. What was filled in stays. */
export default function ConnectionLost({ className }: { className?: string }) {
    return (
        <p role="alert" className={cn('text-base/5.5', className)}>
            Het lukte niet. Kijk of je internet hebt en probeer het nog eens.
        </p>
    );
}
