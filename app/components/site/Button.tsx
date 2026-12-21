import Link from "next/link";
import type { ComponentProps } from "react";

// Buttons from design/SPEC.md: 13/16 medium, 10px 24px padding, 2px radius.
// outline = repeated actions ("I want this"), solid = the one primary action ("Purchase").
type Variant = "outline" | "solid";

const base =
    "inline-flex items-center justify-center rounded-ui border px-6 py-2.5 text-meta font-medium " +
    "transition-[color,background-color,border-color,scale] duration-150 cursor-pointer " +
    // Press feedback (make-interfaces-feel-better: always 0.96); none under reduced motion.
    "active:scale-[0.96] motion-reduce:active:scale-100 " +
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink " +
    "disabled:pointer-events-none disabled:opacity-50";

const variants: Record<Variant, string> = {
    outline: "border-hairline bg-transparent text-ink hover:border-ink hover:bg-ink hover:text-canvas",
    solid: "border-ink bg-ink text-canvas hover:border-ink-hover hover:bg-ink-hover",
};

interface StyleProps {
    variant?: Variant;
    /** Stretch to the container width. */
    fullWidth?: boolean;
    /** 12px vertical padding, for full-width buttons on phones. */
    large?: boolean;
    className?: string;
}

type LinkButtonProps = StyleProps & { href: string } & Omit<ComponentProps<typeof Link>, "href" | "className">;
type NativeButtonProps = StyleProps & { href?: undefined } & Omit<ComponentProps<"button">, "className">;

export function buttonClasses({ variant = "outline", fullWidth, large, className }: StyleProps = {}) {
    return [base, variants[variant], fullWidth && "w-full", large && "py-3", className]
        .filter(Boolean)
        .join(" ");
}

export default function Button(props: LinkButtonProps | NativeButtonProps) {
    const { variant, fullWidth, large, className, ...rest } = props;
    const classes = buttonClasses({ variant, fullWidth, large, className });

    if (rest.href !== undefined) {
        return <Link {...(rest as Omit<LinkButtonProps, keyof StyleProps>)} className={classes} />;
    }

    const { type = "button", ...buttonRest } = rest as Omit<NativeButtonProps, keyof StyleProps>;
    return <button type={type} {...buttonRest} className={classes} />;
}
