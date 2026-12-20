import type { ComponentProps, ReactNode } from "react";

// Admin fields from the Paper "Admin" frames: label above (13/16 medium ink), a 48px
// surface box with a hairline that turns ink on focus. Values are 16px on phones so
// iOS doesn't zoom into the field, 15px from 768px up.

export const fieldBox =
    "block w-full rounded-ui border border-hairline bg-surface px-4 text-[16px] leading-5 text-ink " +
    "placeholder:text-muted transition-colors duration-150 md:text-card " +
    "focus:border-ink focus:outline-none aria-[invalid=true]:border-danger focus:aria-[invalid=true]:border-danger";

interface FieldFrameProps {
    id: string;
    label: string;
    /** Shown on the right of the label row, e.g. a character count. */
    aside?: ReactNode;
    hint?: ReactNode;
    error?: string;
    className?: string;
    children: ReactNode;
}

export function FieldFrame({ id, label, aside, hint, error, className, children }: FieldFrameProps) {
    return (
        <div className={`flex min-w-0 flex-col gap-2 ${className ?? ""}`}>
            <div className="flex items-baseline justify-between gap-4">
                <label htmlFor={id} className="text-meta font-medium text-ink">
                    {label}
                </label>
                {aside}
            </div>
            {children}
            {error ? (
                <p id={`${id}-error`} className="text-meta text-danger">
                    {error}
                </p>
            ) : hint ? (
                <p id={`${id}-hint`} className="text-meta text-muted">
                    {hint}
                </p>
            ) : null}
        </div>
    );
}

type TextFieldProps = { id: string; label: string; error?: string; hint?: ReactNode; aside?: ReactNode; frameClassName?: string } & Omit<
    ComponentProps<"input">,
    "id"
>;

export function TextField({ id, label, error, hint, aside, frameClassName, className, ...input }: TextFieldProps) {
    return (
        <FieldFrame id={id} label={label} error={error} hint={hint} aside={aside} className={frameClassName}>
            <input
                id={id}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
                className={`${fieldBox} h-12 ${className ?? ""}`}
                {...input}
            />
        </FieldFrame>
    );
}

type TextAreaFieldProps = { id: string; label: string; error?: string; hint?: ReactNode; aside?: ReactNode; frameClassName?: string } & Omit<
    ComponentProps<"textarea">,
    "id"
>;

export function TextAreaField({ id, label, error, hint, aside, frameClassName, className, ...textarea }: TextAreaFieldProps) {
    return (
        <FieldFrame id={id} label={label} error={error} hint={hint} aside={aside} className={frameClassName}>
            <textarea
                id={id}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
                className={`${fieldBox} field-sizing-content min-h-36 resize-y py-3.5 leading-6 ${className ?? ""}`}
                {...textarea}
            />
        </FieldFrame>
    );
}

type SelectFieldProps = { id: string; label: string; frameClassName?: string } & Omit<ComponentProps<"select">, "id">;

export function SelectField({ id, label, frameClassName, className, children, ...select }: SelectFieldProps) {
    return (
        <FieldFrame id={id} label={label} className={frameClassName}>
            <div className="relative">
                <select id={id} className={`${fieldBox} h-12 cursor-pointer appearance-none pr-10 ${className ?? ""}`} {...select}>
                    {children}
                </select>
                <span aria-hidden="true" className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-meta text-muted">
                    ▾
                </span>
            </div>
        </FieldFrame>
    );
}

interface SegmentedProps<T extends string> {
    id: string;
    label: string;
    value: T;
    options: { value: T; label: string }[];
    onChange: (value: T) => void;
    className?: string;
}

// The phone's 3-way status toggle: radio buttons drawn as one segmented control.
export function Segmented<T extends string>({ id, label, value, options, onChange, className }: SegmentedProps<T>) {
    return (
        <fieldset className={`flex min-w-0 flex-col gap-2 ${className ?? ""}`}>
            <legend className="mb-2 text-meta font-medium text-ink">{label}</legend>
            <div className="flex rounded-ui border border-hairline">
                {options.map((option, index) => {
                    const checked = option.value === value;
                    return (
                        <label
                            key={option.value}
                            className={`relative flex h-11 flex-1 cursor-pointer items-center justify-center text-meta font-medium transition-colors duration-150 has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-ink ${
                                index > 0 ? "border-l border-hairline" : ""
                            } ${checked ? "bg-ink text-canvas" : "text-ink"}`}
                        >
                            <input
                                type="radio"
                                name={id}
                                value={option.value}
                                checked={checked}
                                onChange={() => onChange(option.value)}
                                className="sr-only"
                            />
                            {option.label}
                        </label>
                    );
                })}
            </div>
        </fieldset>
    );
}
