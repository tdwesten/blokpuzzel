import { CircleCheck, Lock } from 'lucide-react';
import { useId } from 'react';
import type { ComponentProps, ReactNode } from 'react';
import Face from '@/components/blokpuzzel/face';
import { CheckingIcon } from '@/components/blokpuzzel/icons';
import { cn } from '@/lib/utils';

type Props = Omit<ComponentProps<'input'>, 'value' | 'onChange'> & {
    label: string;
    value: string;
    onValueChange?: (value: string) => void;
    /** Shown when the field is full. */
    fullHint?: string;
    hint?: string;
    error?: string;
    status?: 'checking' | 'correct';
    /** Somebody else chose this, so there is nothing to fill in. */
    isLocked?: boolean;
    /** Card is the field on the family screens: it turns white once filled in. */
    look?: 'default' | 'card';
    /** Next to the field, such as a button. */
    after?: ReactNode;
    'data-force'?: string;
};

export default function TextField({
    label,
    value,
    onValueChange,
    fullHint,
    hint,
    error,
    status,
    isLocked = false,
    look = 'default',
    after,
    maxLength,
    disabled,
    className,
    ...props
}: Props) {
    const id = useId();
    const isCard = look === 'card';
    const isWhite = isCard && value !== '' && !error;
    const isFull = maxLength !== undefined && value.length >= maxLength;
    const note = error ?? (isFull ? fullHint : undefined) ?? hint;

    return (
        <div className={cn(disabled && 'opacity-45', className)}>
            <label
                htmlFor={id}
                className={cn(
                    'block text-base/5 font-bold',
                    isCard ? 'mb-2 text-lg/6' : 'mb-1.5',
                )}
            >
                {label}
            </label>
            {isLocked ? (
                <div
                    id={id}
                    className="flex h-13 items-center gap-2 text-lg/6 font-bold"
                >
                    <Lock
                        className="size-5 fill-current [&>path]:fill-none"
                        aria-hidden="true"
                    />
                    {value}
                </div>
            ) : (
                <div className="flex gap-2">
                    <div
                        className={cn(
                            'min-w-0 flex-1 rounded-[14px]',
                            error &&
                                '-m-1 rounded-[18px] bg-white p-1 outline-offset-2! has-[[data-force=focused]]:focus-line has-[input:focus]:focus-line',
                        )}
                    >
                        <div className="relative">
                            <input
                                {...props}
                                id={id}
                                value={value}
                                maxLength={maxLength}
                                disabled={disabled}
                                autoComplete="off"
                                onChange={(event) =>
                                    onValueChange?.(event.target.value)
                                }
                                aria-invalid={error ? true : undefined}
                                aria-describedby={
                                    note ? `${id}-note` : undefined
                                }
                                className={cn(
                                    'block h-13 w-full rounded-[14px] bg-cell px-4 text-lg/6 font-medium text-white caret-white outline-none placeholder:text-white/70',
                                    'over:bg-slot',
                                    isCard && 'px-4.5',
                                    isWhite &&
                                        'bg-white font-bold text-dark caret-dark over:bg-white',
                                    !error &&
                                        'focus:focus-line focused:focus-line',
                                    (isFull || status) && 'pr-18',
                                )}
                            />
                            <span
                                className={cn(
                                    'pointer-events-none absolute inset-y-0 right-4 flex items-center text-white',
                                    isWhite && 'text-dark',
                                )}
                            >
                                {status === 'checking' && (
                                    <CheckingIcon className="size-6" />
                                )}
                                {status === 'correct' && (
                                    <CircleCheck className="size-6 fill-white text-cell" />
                                )}
                                {isFull && !status && !error && (
                                    <span
                                        className="text-base/5 font-bold"
                                        aria-hidden="true"
                                    >
                                        {value.length}/{maxLength}
                                    </span>
                                )}
                            </span>
                        </div>
                        {error && (
                            <p
                                id={`${id}-note`}
                                role="alert"
                                className="flex items-center gap-2 py-2 pr-3 pl-2 text-base/5.5 text-dark"
                            >
                                <Face
                                    size="word"
                                    mouth="wobble"
                                    look={[4, -5]}
                                    viewBox="8 18 84 68"
                                    className="size-10 flex-none"
                                />
                                {error}
                            </p>
                        )}
                    </div>
                    {after}
                </div>
            )}
            {!error && note && (
                <p
                    id={`${id}-note`}
                    role="status"
                    className={cn(
                        'mt-1.5 text-base/5.5',
                        isFull && 'mt-3',
                        isLocked && 'mt-0',
                    )}
                >
                    {note}
                </p>
            )}
        </div>
    );
}
