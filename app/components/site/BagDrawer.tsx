"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { toast } from "sonner";
import Button from "./Button";
import { addToBag, closeBagDrawer, DRAWER_QUERY, useBag, useBagDrawer } from "./bag";
import SiteToaster from "./SiteToaster";
import { useBagWorks } from "./useBagWorks";
import { cardMeta, formatKsh } from "@/lib/format";

// Slide-over bag (plan Phase 8), tablets and up. Opened from the header's Bag
// link and from "In your bag"; on phones those go to the checkout page instead. A native <dialog> gives focus
// trapping, Escape and focus return; the slide and backdrop fade are CSS
// (.bag-drawer in globals.css) and are off under reduced motion.
const DRAWER_TOASTER = "bag-drawer";

export default function BagDrawer() {
    const open = useBagDrawer();
    const pathname = usePathname();
    const dialogRef = useRef<HTMLDialogElement>(null);
    const { remove } = useBag();
    const { items, buyable, total, loading, error, retry } = useBagWorks({ enabled: open });

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;
        if (open && !dialog.open) dialog.showModal();
        if (!open && dialog.open) dialog.close();
    }, [open]);

    // Close when the page changes (e.g. "Check out" or a painting link).
    useEffect(() => {
        closeBagDrawer();
    }, [pathname]);

    // Phones don't get the drawer, so close it if the window narrows to one.
    useEffect(() => {
        const query = window.matchMedia(DRAWER_QUERY);
        const onChange = (event: MediaQueryListEvent) => !event.matches && closeBagDrawer();
        query.addEventListener("change", onChange);
        return () => query.removeEventListener("change", onChange);
    }, []);

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby="bag-drawer-title"
            data-lock-scroll
            className="bag-drawer"
            onClose={closeBagDrawer}
            // A click on the backdrop lands on the <dialog> itself, not its content.
            onClick={(event) => event.target === event.currentTarget && closeBagDrawer()}
        >
            <div className="flex h-full flex-col">
                <div className="flex h-20 shrink-0 items-center justify-between border-b border-hairline px-6">
                    <h2 id="bag-drawer-title" className="text-total font-medium text-ink">
                        Your bag
                    </h2>
                    <button
                        type="button"
                        onClick={closeBagDrawer}
                        className="relative cursor-pointer text-meta font-medium text-muted transition-colors duration-150 after:absolute after:-inset-x-2 after:-inset-y-3 after:content-[''] hover:text-ink"
                    >
                        Close
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto px-6">
                    {error ? (
                        <div className="flex flex-col items-start gap-4 py-8">
                            <p className="text-story text-ink">Your bag didn&apos;t load this time.</p>
                            <Button onClick={retry}>Try again</Button>
                        </div>
                    ) : loading && items.length === 0 ? (
                        <div aria-busy="true" aria-label="Loading your bag" className="flex flex-col gap-4 py-6">
                            <div className="h-20 animate-pulse bg-surface" />
                            <div className="h-20 animate-pulse bg-surface" />
                        </div>
                    ) : items.length === 0 ? (
                        <div className="flex flex-col items-start gap-4 py-8">
                            <p className="text-story text-ink">Your bag is empty.</p>
                            <Button href="/" onClick={closeBagDrawer}>
                                Browse works
                            </Button>
                        </div>
                    ) : (
                        <ul aria-label="Paintings in your bag" className="flex flex-col">
                            {items.map((work) => {
                                const meta = cardMeta(work);
                                return (
                                    <li key={work.id} className="flex gap-4 border-b border-hairline py-4">
                                        <div className="relative h-20 w-16 shrink-0 overflow-hidden border border-hairline bg-surface">
                                            {work.image && (
                                                <Image src={work.image} alt="" fill sizes="64px" quality={60} className="object-cover" />
                                            )}
                                        </div>
                                        <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                                            <div className="flex min-w-0 flex-col gap-1">
                                                <p className="text-card text-ink">{work.title}</p>
                                                {meta && <p className="text-meta text-muted tabular-nums">{meta}</p>}
                                                {!work.buyable && (
                                                    <p className="text-meta text-ink">
                                                        {work.missing ? "No longer listed." : "No longer available."}
                                                    </p>
                                                )}
                                            </div>
                                            <button
                                                type="button"
                                                aria-label={`Remove ${work.title}`}
                                                onClick={() => {
                                                    remove(work.id);
                                                    toast(`Removed ${work.title}`, {
                                                        id: `removed-${work.id}`,
                                                        toasterId: DRAWER_TOASTER,
                                                        action: { label: "Undo", onClick: () => addToBag(work.id) },
                                                    });
                                                }}
                                                className="relative self-start cursor-pointer text-meta font-medium text-muted transition-colors duration-150 after:absolute after:-inset-x-2 after:-inset-y-3 after:content-[''] hover:text-ink"
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </div>

                {items.length > 0 && !error && (
                    <div className="flex shrink-0 flex-col gap-4 border-t border-hairline px-6 pt-5 pb-6">
                        <p className="flex justify-between text-total font-medium text-ink">
                            <span>Total</span>
                            <span className="tabular-nums">{formatKsh(total)}</span>
                        </p>
                        {buyable.length > 0 ? (
                            <Button href="/checkout" variant="solid" large fullWidth onClick={closeBagDrawer}>
                                Check out
                            </Button>
                        ) : (
                            <p className="text-note text-muted">Nothing in your bag is available any more.</p>
                        )}
                        <button
                            type="button"
                            onClick={closeBagDrawer}
                            className="cursor-pointer self-center py-1 text-meta font-medium text-muted transition-colors duration-150 hover:text-ink"
                        >
                            Keep browsing
                        </button>
                    </div>
                )}
            </div>
            {/* A modal dialog sits above the page and makes it inert, so the site
                toaster would be hidden behind it. The drawer gets its own. */}
            <SiteToaster id={DRAWER_TOASTER} position="top-center" />
        </dialog>
    );
}
