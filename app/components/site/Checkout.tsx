"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Button from "./Button";
import Container from "./Container";
import Field from "./Field";
import { addToBag, useBag } from "./bag";
import { loadBagWorks, type BagWork } from "../../(site)/checkout/actions";
import { cardMeta, formatKsh } from "@/lib/format";

type OrderField = "name" | "phone" | "email" | "area";

const noop = () => () => {};
function useHydrated() {
    return useSyncExternalStore(noop, () => true, () => false);
}

const headingClass = "text-title font-medium tracking-heading text-ink";

// Checkout (design/SPEC.md §3, Checkout; §4, Mobile Checkout).
// Desktop (lg, 1024+): one bordered row per piece on the left, the surface panel with
// the form on the right. Phones and tablets: heading, list, fields, total, Purchase; on
// tablets the column is held to 584px. The two-column layout starts at lg, not md,
// because at 768 the 232px thumbnails leave no room for the text.
export default function Checkout() {
    const hydrated = useHydrated();
    const router = useRouter();
    const { ids, remove } = useBag();
    const [works, setWorks] = useState<Record<string, BagWork>>({});
    const [loadError, setLoadError] = useState(false);
    const [attempt, setAttempt] = useState(0);
    const [phase, setPhase] = useState<"idle" | "submitting" | "placed">("idle");
    const [fieldErrors, setFieldErrors] = useState<Partial<Record<OrderField, string>>>({});

    // Load details for ids we haven't seen yet. Removing a piece needs no reload.
    const missing = ids.filter((id) => !works[id]);
    const missingKey = missing.join(",");
    useEffect(() => {
        if (!missingKey) return;
        let cancelled = false;
        loadBagWorks(missingKey.split(","))
            .then((loaded) => {
                if (cancelled) return;
                setLoadError(false);
                setWorks((prev) => ({ ...prev, ...Object.fromEntries(loaded.map((w) => [w.id, w])) }));
            })
            .catch(() => !cancelled && setLoadError(true));
        return () => {
            cancelled = true;
        };
    }, [missingKey, attempt]);

    const items = useMemo(() => ids.map((id) => works[id]).filter((w): w is BagWork => Boolean(w)), [ids, works]);
    const buyable = items.filter((w) => w.buyable);
    const total = buyable.reduce((sum, w) => sum + (w.price ?? 0), 0);
    const loading = !hydrated || (missing.length > 0 && !loadError);

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (buyable.length === 0 || phase !== "idle") return;
        setPhase("submitting");
        setFieldErrors({});

        try {
            const form = Object.fromEntries(new FormData(event.currentTarget));
            const res = await fetch("/api/orders", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...form, workIds: buyable.map((w) => w.id) }),
            });
            const data = await res.json().catch(() => ({}));

            if (res.ok && data.token) {
                // Let the button's success state land before the page changes.
                setPhase("placed");
                const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
                setTimeout(() => router.push(`/order/${data.token}`), reduceMotion ? 300 : 900);
                return;
            }
            if (res.status === 409 && Array.isArray(data.unavailable)) {
                setWorks((prev) => {
                    const next = { ...prev };
                    for (const id of data.unavailable as string[]) if (next[id]) next[id] = { ...next[id], buyable: false };
                    return next;
                });
            }
            setFieldErrors(data.fields ?? {});
            // Put the cursor in the first field that needs fixing.
            const firstInvalid = (["name", "phone", "email", "area"] as const).find((f) => data.fields?.[f]);
            if (firstInvalid) document.getElementById(firstInvalid)?.focus();
            toast.error(data.error ?? "Your order didn't go through. Please try again.");
        } catch {
            toast.error("Your order didn't go through. Check your connection and try again.");
        }
        setPhase("idle");
    }

    function handleRemove(work: BagWork) {
        remove(work.id);
        toast(`Removed ${work.title}`, {
            id: `removed-${work.id}`,
            action: { label: "Undo", onClick: () => addToBag(work.id) },
        });
    }

    if (loading) return <CheckoutSkeleton />;

    if (loadError) {
        return (
            <Container>
                <div className="mt-12 flex max-w-story flex-col items-start gap-5 lg:mt-16">
                    <h1 className={headingClass}>Check Out</h1>
                    <p className="text-story text-ink">Your bag didn&apos;t load this time.</p>
                    <Button
                        onClick={() => {
                            setLoadError(false);
                            setAttempt((n) => n + 1);
                        }}
                    >
                        Try again
                    </Button>
                </div>
            </Container>
        );
    }

    if (items.length === 0) {
        return (
            <Container>
                <div className="mt-12 flex max-w-story flex-col items-start gap-5 lg:mt-16">
                    <h1 className={headingClass}>Check Out</h1>
                    <p className="text-story text-ink">Your bag is empty.</p>
                    <Button href="/">Browse works</Button>
                </div>
            </Container>
        );
    }

    return (
        <Container>
            <div className="mt-6 flex flex-col gap-8 md:max-w-[584px] lg:mt-10 lg:max-w-none lg:grid lg:grid-cols-[minmax(0,584fr)_minmax(0,504fr)] lg:items-start lg:gap-16">
                <h1 className={`${headingClass} lg:hidden`}>Check Out</h1>

                <ul aria-label="Your bag" className="flex flex-col border-t border-hairline lg:gap-4 lg:border-t-0">
                    {items.map((work) => (
                        <BagRow key={work.id} work={work} onRemove={() => handleRemove(work)} />
                    ))}
                </ul>

                <form
                    onSubmit={handleSubmit}
                    // Clear a field's error state as soon as the buyer starts fixing it.
                    onInput={(event) => {
                        const name = (event.target as HTMLInputElement).name as OrderField;
                        if (fieldErrors[name]) setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
                    }}
                    className="flex flex-col gap-8 lg:sticky lg:top-8 lg:gap-6 lg:rounded-ui lg:bg-surface lg:p-8"
                >
                    <h1 className={`${headingClass} hidden lg:block`}>Check Out</h1>

                    <div className="flex flex-col gap-3">
                        <Field label="Name" name="name" autoComplete="name" required maxLength={100} aria-invalid={Boolean(fieldErrors.name)} />
                        <Field
                            label="Phone / M-Pesa number"
                            name="phone"
                            type="tel"
                            inputMode="tel"
                            autoComplete="tel"
                            required
                            maxLength={20}
                            aria-invalid={Boolean(fieldErrors.phone)}
                        />
                        <Field label="Email" name="email" type="email" autoComplete="email" required maxLength={200} aria-invalid={Boolean(fieldErrors.email)} />
                        <Field
                            label="Delivery area"
                            name="area"
                            autoComplete="address-level2"
                            required
                            maxLength={120}
                            aria-invalid={Boolean(fieldErrors.area)}
                        />
                        {/* Honeypot for bots: hidden from people and screen readers. */}
                        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                            <label>
                                Company
                                <input type="text" name="company" tabIndex={-1} autoComplete="off" />
                            </label>
                        </div>
                    </div>

                    <div className="flex flex-col gap-4 lg:gap-5">
                        <p className="flex justify-between text-total font-medium text-ink lg:justify-start lg:gap-1.5">
                            <span>
                                Total<span className="hidden lg:inline">:</span>
                            </span>
                            <span className="tabular-nums">{formatKsh(total)}</span>
                        </p>

                        <PurchaseButton phase={phase} disabled={buyable.length === 0} />

                        <p className="text-note text-muted">
                            Nothing is charged now. I&apos;ll message you on WhatsApp to arrange payment and delivery, or a
                            studio pickup.
                        </p>
                    </div>
                </form>
            </div>
        </Container>
    );
}

// Purchase, with a short success state before the confirmation page: the label fades
// out while a check and "Order placed" scale up from 0.25 and sharpen from a 4px blur
// (make-interfaces-feel-better, contextual icon animation). Both layers stay in the DOM
// so the swap can animate both ways; reduced motion swaps instantly. The button never
// uses `disabled` while busy, so it keeps its full ink colour.
function PurchaseButton({ phase, disabled }: { phase: "idle" | "submitting" | "placed"; disabled: boolean }) {
    const placed = phase === "placed";
    const swap = "col-start-1 row-start-1 transition-[opacity,filter,scale,translate] duration-300 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none";

    return (
        <Button
            type="submit"
            variant="solid"
            large
            fullWidth
            disabled={disabled}
            aria-disabled={phase !== "idle" || undefined}
            aria-label={placed ? "Order placed" : phase === "submitting" ? "Placing your order" : "Purchase"}
            className="active:scale-[0.96] motion-reduce:active:scale-100 aria-disabled:cursor-default"
        >
            <span className="grid place-items-center">
                <span aria-hidden={placed} className={`${swap} ${placed ? "-translate-y-1 opacity-0 blur-[4px]" : ""}`}>
                    {phase === "submitting" ? "Placing your order…" : "Purchase"}
                </span>
                <span
                    aria-hidden={!placed}
                    className={`${swap} flex items-center gap-2 ${placed ? "scale-100 opacity-100 blur-0" : "scale-[0.25] opacity-0 blur-[4px]"}`}
                >
                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                        <path d="M3 8.5l3.2 3L13 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    Order placed
                </span>
            </span>
            <span role="status" className="sr-only">
                {placed ? "Order placed. Opening your confirmation." : ""}
            </span>
        </Button>
    );
}

function BagRow({ work, onRemove }: { work: BagWork; onRemove: () => void }) {
    const meta = cardMeta(work);
    return (
        <li className="flex gap-4 border-b border-hairline py-4 lg:gap-6 lg:border lg:p-4">
            <div className="relative h-24 w-20 shrink-0 overflow-hidden border border-hairline bg-surface lg:h-[264px] lg:w-[232px]">
                {work.image && (
                    <Image src={work.image} alt="" fill sizes="(min-width: 1024px) 232px, 80px" className="object-cover" />
                )}
            </div>
            {/* Details at the top, Remove at the bottom: both ends of the column line up
                with the thumbnail, so the row reads as one balanced block. */}
            <div className="flex min-w-0 flex-1 flex-col justify-between gap-3 lg:py-1">
                <div className="flex min-w-0 flex-col gap-1">
                    <p className="text-card text-ink">{work.title}</p>
                    {meta && <p className="text-meta text-muted tabular-nums">{meta}</p>}
                    {!work.buyable && (
                        <p className="mt-2 max-w-[260px] text-note text-ink">
                            {work.missing ? "No longer listed." : "No longer available."} It isn&apos;t in your total.
                        </p>
                    )}
                </div>
                <button
                    type="button"
                    onClick={onRemove}
                    aria-label={`Remove ${work.title}`}
                    className="relative self-start cursor-pointer text-meta font-medium text-muted underline decoration-transparent underline-offset-4 transition-colors duration-150 after:absolute after:-inset-x-2 after:-inset-y-3 after:content-[''] hover:text-ink hover:decoration-ink"
                >
                    Remove
                </button>
            </div>
        </li>
    );
}

function CheckoutSkeleton() {
    return (
        <Container>
            <div
                aria-busy="true"
                aria-label="Loading your bag"
                className="mt-6 flex flex-col gap-8 lg:mt-10 lg:grid lg:grid-cols-[minmax(0,584fr)_minmax(0,504fr)] lg:gap-16"
            >
                <div className="flex flex-col gap-4">
                    <div className="h-[120px] animate-pulse bg-surface lg:h-[298px]" />
                </div>
                <div className="h-[420px] animate-pulse rounded-ui bg-surface lg:h-[530px]" />
            </div>
        </Container>
    );
}
