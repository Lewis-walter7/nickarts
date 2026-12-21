"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { WorkStatus } from "@/models/GalleryWork";

// The Actions cell of a Works row: Edit and Mark sold / Relist.
export default function WorkRowActions({ id, title, status }: { id: string; title: string; status: WorkStatus }) {
    const router = useRouter();
    const [pending, startTransition] = useTransition();
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(false);

    const next: WorkStatus = status === "sold" ? "available" : "sold";
    const label = status === "sold" ? "Relist" : "Mark sold";
    const busy = saving || pending;

    async function apply() {
        setError(false);
        setSaving(true);
        const res = await fetch(`/api/gallery/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status: next }),
        }).catch(() => null);
        setSaving(false);
        if (!res?.ok) {
            setError(true);
            toast.error(`${title} didn't update. Try again.`);
            return;
        }
        toast(next === "sold" ? `${title} is marked sold and off the site.` : `${title} is back on the site.`);
        startTransition(() => router.refresh());
    }

    const action =
        "cursor-pointer text-meta font-medium transition-colors duration-150 hover:text-muted " +
        "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink disabled:opacity-50";

    return (
        <div className="flex items-center justify-end gap-6">
            <Link href={`/admin/works/${id}`} aria-label={`Edit ${title}`} className={`${action} text-ink`}>
                Edit
            </Link>
            <button
                type="button"
                disabled={busy}
                onClick={apply}
                aria-label={`${label}: ${title}`}
                className={`${action} w-18 text-right text-ink`}
            >
                {busy ? "Saving…" : error ? "Try again" : label}
            </button>
        </div>
    );
}
