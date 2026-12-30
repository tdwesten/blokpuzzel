import type { Problem } from '@/hooks/use-connection';
import { t } from '@/lib/blokpuzzel/language';
import { cn } from '@/lib/utils';

/** Next to the button that did not work. What was filled in stays. */
export default function ConnectionLost({
    problem,
    className,
}: {
    problem: Problem;
    className?: string;
}) {
    return (
        <p role="alert" className={cn('text-base/5.5', className)}>
            {t.problems[problem]}
        </p>
    );
}
