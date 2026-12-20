"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { WorkStatus } from "@/models/GalleryWork";

// The Actions cell of a Works row: Edit and Mark sold / Relist. A reserved piece belongs
// to an open order, so marking it sold asks once, inline, instead of a browser dialog.
export default function WorkRowActions({ id, title, status }: { id: string; title: string; status: WorkStatus }) {
    const router = useRouter();
    const [pending, startTransition] = useTransition();
    const [saving, setSaving] = useState(false);
    const [confirming, setConfirming] = useState(false);
    const [error, setError] = useState(false);

    const next: WorkStatus = status === "sold" ? "available" : "sold";
    const label = status === "sold" ? "Relist" : "Mark sold";
    const busy = saving || pending;

    async function apply() {
        setConfirming(false);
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
        toast(next === "sold" ? `${title} is marked sold.` : `${title} is back on the site.`);
        startTransition(() => router.refresh());
    }

    const action =
        "cursor-pointer text-meta font-medium transition-colors duration-150 hover:text-muted " +
        "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink disabled:opacity-50";

    if (confirming) {
        return (
            <div className="flex items-center justify-end gap-4" role="group" aria-label={`Mark ${title} sold?`}>
                <span className="text-meta text-muted">In an open order</span>
                <button type="button" onClick={apply} className={`${action} text-ink`} autoFocus>
                    Mark sold
                </button>
                <button type="button" onClick={() => setConfirming(false)} className={`${action} text-muted`}>
                    Keep
                </button>
            </div>
        );
    }

    return (
        <div className="flex items-center justify-end gap-6">
            <Link href={`/admin/works/${id}`} aria-label={`Edit ${title}`} className={`${action} text-ink`}>
                Edit
            </Link>
            <button
                type="button"
                disabled={busy}
                onClick={() => (status === "reserved" ? setConfirming(true) : apply())}
                aria-label={`${label}: ${title}`}
                className={`${action} w-18 text-right text-ink`}
            >
                {busy ? "Saving…" : error ? "Try again" : label}
            </button>
        </div>
    );
}
