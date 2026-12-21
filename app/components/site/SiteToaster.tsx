"use client";

import { Toaster, type ToasterProps } from "sonner";

// Toasts for the site (Sonner). Ink on canvas, 2px radius and DM Sans, so they read as
// part of the design rather than a library default. One soft shadow lifts them off the page.
// Use toast() for information and toast.error() for failures (danger fill plus an icon,
// so colour is never the only cue). The bag drawer mounts a second one with its
// own id and position; toasts reach it via toast(..., { toasterId }).
export default function SiteToaster({
    id,
    position = "bottom-center",
}: Pick<ToasterProps, "id" | "position">) {
    return (
        <Toaster
            id={id}
            position={position}
            offset={24}
            mobileOffset={16}
            gap={8}
            toastOptions={{
                unstyled: true,
                classNames: {
                    toast:
                        "flex w-full items-center gap-4 rounded-ui bg-ink px-4 py-3 font-body text-note text-canvas " +
                        "shadow-[0_8px_24px_rgb(28_27_24/0.16)] md:w-[356px]",
                    title: "text-pretty",
                    // Errors get the one warm red in the palette; info toasts stay ink.
                    error: "bg-danger!",
                    icon: "shrink-0 text-canvas",
                    actionButton:
                        "ml-auto shrink-0 cursor-pointer text-meta font-medium text-canvas underline underline-offset-4",
                },
            }}
        />
    );
}
