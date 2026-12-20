import type { ComponentProps } from "react";

// Text field from design/SPEC.md (Fields): 56px tall on desktop with a canvas fill,
// 52px with a surface fill on phones, 1px hairline, 2px radius, 13/16 muted label.
// The label sits where the frame draws it (inset 16px, vertically centred) and moves
// to the top once the field has focus or a value, so it never disappears.
// Values are 16px so phones don't zoom in on focus.
type InputProps = { label: string; multiline?: false } & ComponentProps<"input">;
type TextareaProps = { label: string; multiline: true } & ComponentProps<"textarea">;

const box =
    "peer block w-full rounded-ui border border-hairline bg-surface px-4 text-story leading-5 text-ink " +
    "transition-colors duration-150 md:bg-canvas " +
    "focus:border-ink focus:outline-none aria-[invalid=true]:border-danger focus:aria-[invalid=true]:border-danger";

const labelClass =
    "pointer-events-none absolute left-4 text-meta text-muted transition-all duration-150 " +
    "peer-focus:top-2 peer-[:not(:placeholder-shown)]:top-2";

export default function Field(props: InputProps | TextareaProps) {
    const id = props.id ?? props.name;
    const label = (
        <label htmlFor={id} className={`${labelClass} top-[18px] md:top-5`}>
            {props.label}
        </label>
    );

    if (props.multiline) {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars -- strip props the textarea must not get
        const { label: _label, multiline, className, ...rest } = props;
        return (
            <div className={`relative ${className ?? ""}`}>
                <textarea {...rest} id={id} placeholder=" " className={`${box} min-h-40 resize-y pt-7 pb-3`} />
                {label}
            </div>
        );
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars -- strip props the input must not get
    const { label: _label, multiline, className, ...rest } = props;
    return (
        <div className={`relative ${className ?? ""}`}>
            <input {...rest} id={id} placeholder=" " className={`${box} h-[52px] pt-5 md:h-14 md:pt-6`} />
            {label}
        </div>
    );
}
