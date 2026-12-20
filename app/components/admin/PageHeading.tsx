import type { ReactNode } from "react";

// Page heading from the admin frames: 34/39 title, a 13/16 muted count line under it,
// and the page's one primary action on the right (desktop).
export default function PageHeading({ title, summary, action }: { title: string; summary?: ReactNode; action?: ReactNode }) {
    return (
        <div className="flex items-end justify-between gap-6">
            <div className="flex flex-col gap-1 md:gap-2">
                <h1 className="text-title font-medium tracking-heading text-ink">{title}</h1>
                {summary && <p className="text-meta text-muted">{summary}</p>}
            </div>
            {action}
        </div>
    );
}
