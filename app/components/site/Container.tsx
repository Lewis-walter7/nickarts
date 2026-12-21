import type { ComponentProps } from "react";

// Page width from design/SPEC.md: 64px margins on desktop, 24px on phones,
// content never wider than 1152px.
export default function Container({ className, ...props }: ComponentProps<"div">) {
    return (
        <div
            {...props}
            className={["mx-auto w-full max-w-page px-6 md:px-16", className].filter(Boolean).join(" ")}
        />
    );
}
