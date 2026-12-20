"use client";

import { Fragment, useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Button from "../site/Button";
import { OrderStatusMark } from "./StatusMark";
import Thumb from "./Thumb";
import type { AdminOrder } from "@/lib/admin";
import { orderDate } from "@/lib/adminFormat";
import { formatKsh } from "@/lib/format";
import { formatKenyanPhone } from "@/lib/phone";
import type { OrderStatus } from "@/models/Order";

// Orders table (from 1024px) and stacked rows (below). A row opens to show the pieces,
// the buyer's contact and what happens next. Complete and Cancel ask once, inline,
// inside the opened row, because both change what the site shows.

type Move = { to: OrderStatus; label: string; primary?: boolean };

const moves: Record<OrderStatus, Move[]> = {
    pending: [
        { to: "confirmed", label: "Confirm", primary: true },
        { to: "cancelled", label: "Cancel" },
    ],
    confirmed: [
        { to: "completed", label: "Complete", primary: true },
        { to: "cancelled", label: "Cancel" },
    ],
    completed: [],
    cancelled: [],
};

const needsConfirm: Partial<Record<OrderStatus, { question: string; yes: string; no: string }>> = {
    completed: { question: "Paid and handed over? The pieces will show as sold.", yes: "Mark complete", no: "Not yet" },
    cancelled: { question: "Cancel this order? Its pieces go back on the site.", yes: "Cancel order", no: "Keep order" },
};

function pieceWord(count: number) {
    return count === 1 ? "The piece is" : count === 2 ? "Both pieces are" : `All ${count} pieces are`;
}

function nextStep(order: AdminOrder) {
    const count = order.items.length;
    switch (order.status) {
        case "pending":
            return `${pieceWord(count)} reserved. Confirm once payment is agreed. Cancelling puts ${count === 1 ? "it" : "them"} back on the site.`;
        case "confirmed":
            return `Mark it complete once it's paid and handed over; the ${count === 1 ? "piece then shows" : "pieces then show"} as sold. Cancelling puts ${count === 1 ? "it" : "them"} back on the site.`;
        case "completed":
            return `Paid and handed over. The ${count === 1 ? "piece shows" : "pieces show"} as sold on the site.`;
        case "cancelled":
            return `Cancelled. The ${count === 1 ? "piece went" : "pieces went"} back on the site.`;
    }
}

function whatsappLink(order: AdminOrder) {
    const firstName = order.customer.name.split(" ")[0];
    const text = `Hi ${firstName}, it's Nick. Thanks for order ${order.number}! Let's arrange payment and delivery.`;
    return `https://wa.me/${order.customer.phone.replace("+", "")}?text=${encodeURIComponent(text)}`;
}

const doneMessage: Record<OrderStatus, (order: AdminOrder) => string> = {
    pending: (order) => `${order.number} is pending.`,
    confirmed: (order) => `${order.number} confirmed.`,
    completed: (order) => `${order.number} complete. The pieces show as sold.`,
    cancelled: (order) => `${order.number} cancelled. The pieces are back on the site.`,
};

/** "Delivery to Kilimani", but "Studio pickup" stays as the buyer wrote it. */
function deliveryLine(area: string) {
    return /pick ?up|collect|studio/i.test(area) ? area : `Delivery to ${area}`;
}

const isClosed = (status: OrderStatus) => status === "completed" || status === "cancelled";

export default function OrdersList({ orders }: { orders: AdminOrder[] }) {
    const router = useRouter();
    const [, startTransition] = useTransition();
    // The newest waiting order starts open, as in the frame.
    const [open, setOpen] = useState<Set<string>>(() => {
        const first = orders.find((order) => order.status === "pending");
        return new Set(first ? [first.id] : []);
    });
    const [asking, setAsking] = useState<{ id: string; to: OrderStatus } | null>(null);
    const [busyId, setBusyId] = useState<string | null>(null);
    const [errors, setErrors] = useState<Record<string, string>>({});

    // Links like /admin/orders#NW-0142 (the phone banner) open that order.
    useEffect(() => {
        const number = decodeURIComponent(window.location.hash.slice(1));
        const target = orders.find((order) => order.number === number);
        if (!target) return;
        setOpen((current) => new Set(current).add(target.id));
        requestAnimationFrame(() => document.getElementById(`order-${target.id}`)?.scrollIntoView({ block: "start" }));
    }, [orders]);

    function toggle(id: string) {
        setOpen((current) => {
            const next = new Set(current);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    }

    function request(order: AdminOrder, to: OrderStatus) {
        if (needsConfirm[to]) {
            setOpen((current) => new Set(current).add(order.id));
            setAsking({ id: order.id, to });
            return;
        }
        change(order, to);
    }

    async function change(order: AdminOrder, to: OrderStatus) {
        setAsking(null);
        setBusyId(order.id);
        setErrors((current) => {
            const next = { ...current };
            delete next[order.id];
            return next;
        });
        try {
            const res = await fetch(`/api/orders/${order.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: to }),
            });
            if (!res.ok) {
                const data = await res.json().catch(() => ({}));
                throw new Error(data.error ?? "That change didn't save. Try again.");
            }
            toast(doneMessage[to](order));
            startTransition(() => router.refresh());
        } catch (error) {
            setErrors((current) => ({
                ...current,
                [order.id]: error instanceof Error && error.message ? error.message : "That change didn't save. Try again.",
            }));
            setOpen((current) => new Set(current).add(order.id));
        } finally {
            setBusyId(null);
        }
    }

    const rowProps = (order: AdminOrder) => ({
        order,
        isOpen: open.has(order.id),
        busy: busyId === order.id,
        asking: asking?.id === order.id ? asking.to : null,
        error: errors[order.id],
        onToggle: () => toggle(order.id),
        onRequest: (to: OrderStatus) => request(order, to),
        onConfirm: (to: OrderStatus) => change(order, to),
        onDismiss: () => setAsking(null),
    });

    return (
        <>
            <table className="hidden w-full table-fixed border-collapse text-left lg:table">
                <caption className="sr-only">Orders, newest first</caption>
                <colgroup>
                    <col className="w-[120px]" />
                    <col className="w-[204px]" />
                    <col className="w-[144px]" />
                    <col />
                    <col className="w-[120px]" />
                    <col className="w-[128px]" />
                    <col className="w-[184px]" />
                </colgroup>
                <thead>
                    <tr className="border-b border-hairline text-meta text-muted">
                        <th scope="col" className="pb-3 pl-4 font-normal">Order</th>
                        <th scope="col" className="pb-3 pl-6 font-normal">Buyer</th>
                        <th scope="col" className="pb-3 pl-6 font-normal">Delivery</th>
                        <th scope="col" className="pb-3 pl-6 font-normal">Pieces</th>
                        <th scope="col" className="pb-3 pl-6 font-normal">Total</th>
                        <th scope="col" className="pb-3 pl-6 font-normal">Status</th>
                        <th scope="col" className="pr-4 pb-3 pl-6 text-right font-normal">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {orders.map((order) => (
                        <TableRow key={order.id} {...rowProps(order)} />
                    ))}
                </tbody>
            </table>

            <ul className="flex flex-col border-t border-hairline lg:hidden">
                {orders.map((order) => (
                    <StackedRow key={order.id} {...rowProps(order)} />
                ))}
            </ul>
        </>
    );
}

interface RowProps {
    order: AdminOrder;
    isOpen: boolean;
    busy: boolean;
    asking: OrderStatus | null;
    error?: string;
    onToggle: () => void;
    onRequest: (to: OrderStatus) => void;
    onConfirm: (to: OrderStatus) => void;
    onDismiss: () => void;
}

const textAction =
    "cursor-pointer text-meta font-medium transition-colors duration-150 disabled:opacity-50 " +
    "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink";

function Actions({ order, isOpen, busy, onToggle, onRequest }: RowProps) {
    const available = moves[order.status];
    if (available.length === 0) {
        return (
            <button type="button" onClick={onToggle} aria-expanded={isOpen} className={`${textAction} text-muted hover:text-ink`}>
                {isOpen ? "Hide" : "View"}
                <span className="sr-only"> order {order.number}</span>
            </button>
        );
    }
    return (
        <>
            {available.map((move) => (
                <button
                    key={move.to}
                    type="button"
                    disabled={busy}
                    onClick={() => onRequest(move.to)}
                    className={`${textAction} ${move.primary ? "text-ink hover:text-muted" : "text-muted hover:text-ink"}`}
                >
                    {busy && move.primary ? "Saving…" : move.label}
                    <span className="sr-only"> order {order.number}</span>
                </button>
            ))}
        </>
    );
}

function TableRow(props: RowProps) {
    const { order, isOpen, onToggle } = props;
    const closed = isClosed(order.status);
    const cell = "py-5 pl-6 align-middle";
    return (
        <Fragment>
            <tr
                id={`order-${order.id}`}
                onClick={(event) => {
                    if ((event.target as HTMLElement).closest("button, a")) return;
                    onToggle();
                }}
                className={`cursor-pointer transition-colors duration-150 ${
                    isOpen ? "bg-surface" : "border-b border-hairline hover:bg-surface/60"
                }`}
            >
                <td className={`py-5 pl-4 align-middle ${isOpen ? "shadow-[inset_2px_0_0_var(--color-ink)]" : ""}`}>
                    <div className={`flex flex-col gap-1 ${closed ? "opacity-60" : ""}`}>
                        <button
                            type="button"
                            onClick={onToggle}
                            aria-expanded={isOpen}
                            aria-controls={`order-details-${order.id}`}
                            className="w-fit cursor-pointer text-left text-card text-ink tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                        >
                            {order.number}
                        </button>
                        <span className="text-meta text-muted">{orderDate(order.createdAt)}</span>
                    </div>
                </td>
                <td className={cell}>
                    <div className={`flex min-w-0 flex-col gap-1 ${closed ? "opacity-60" : ""}`}>
                        <span className="truncate text-card text-ink">{order.customer.name}</span>
                        <span className="text-meta text-muted tabular-nums">{formatKenyanPhone(order.customer.phone)}</span>
                    </div>
                </td>
                <td className={`${cell} text-meta text-ink ${closed ? "opacity-60" : ""}`}>
                    <span className="line-clamp-2">{order.customer.area}</span>
                </td>
                <td className={`${cell} text-meta text-ink ${closed ? "opacity-60" : ""}`}>
                    <span className="line-clamp-2">{order.items.map((item) => item.title).join(", ")}</span>
                </td>
                <td className={`${cell} text-card text-ink tabular-nums ${closed ? "opacity-60" : ""}`}>{formatKsh(order.total)}</td>
                <td className={cell}>
                    <OrderStatusMark status={order.status} />
                </td>
                <td className={`${cell} pr-4`}>
                    <div className="flex items-center justify-end gap-5">
                        <Actions {...props} />
                    </div>
                </td>
            </tr>
            {isOpen && (
                <tr className="border-b border-hairline bg-surface">
                    <td colSpan={7} id={`order-details-${order.id}`} className="pt-1 pr-4 pb-6 pl-36">
                        <Details {...props} />
                    </td>
                </tr>
            )}
        </Fragment>
    );
}

function StackedRow(props: RowProps) {
    const { order, isOpen, onToggle } = props;
    const closed = isClosed(order.status);
    return (
        <li id={`order-${order.id}`} className={`border-b border-hairline ${isOpen ? "bg-surface shadow-[inset_2px_0_0_var(--color-ink)]" : ""}`}>
            <button
                type="button"
                onClick={onToggle}
                aria-expanded={isOpen}
                aria-controls={`order-details-m-${order.id}`}
                className={`flex w-full cursor-pointer flex-col gap-1 py-4 text-left ${isOpen ? "px-4" : ""}`}
            >
                <span className="flex items-center justify-between gap-4">
                    <span className={`text-meta text-muted tabular-nums ${closed ? "opacity-60" : ""}`}>
                        {order.number} · {orderDate(order.createdAt)}
                    </span>
                    <OrderStatusMark status={order.status} />
                </span>
                <span className={`flex flex-col gap-1 ${closed ? "opacity-60" : ""}`}>
                    <span className="flex items-baseline justify-between gap-4 pt-1">
                        <span className="truncate text-card text-ink">{order.customer.name}</span>
                        <span className="shrink-0 text-card text-ink tabular-nums">{formatKsh(order.total)}</span>
                    </span>
                    <span className="text-meta text-muted">
                        {order.items.map((item) => item.title).join(", ")} · {order.customer.area}
                    </span>
                </span>
            </button>
            {isOpen && (
                <div id={`order-details-m-${order.id}`} className="px-4 pb-5">
                    <Details {...props} />
                </div>
            )}
            {!isOpen && moves[order.status].length > 0 && (
                <div className="-mt-2 flex gap-6 pb-2">
                    {moves[order.status].map((move) => (
                        <button
                            key={move.to}
                            type="button"
                            disabled={props.busy}
                            onClick={() => props.onRequest(move.to)}
                            className={`flex h-11 items-center ${textAction} ${move.primary ? "text-ink" : "text-muted"}`}
                        >
                            {props.busy && move.primary ? "Saving…" : move.label}
                            <span className="sr-only"> order {order.number}</span>
                        </button>
                    ))}
                </div>
            )}
        </li>
    );
}

function Details({ order, asking, busy, error, onConfirm, onDismiss, onRequest }: RowProps) {
    const confirm = asking ? needsConfirm[asking] : undefined;
    return (
        <div className="flex flex-col gap-6">
            {confirm && asking && (
                <div role="alert" className="flex flex-col gap-3 border-l-2 border-ink bg-canvas px-4 py-3 md:flex-row md:items-center md:justify-between">
                    <p className="text-meta text-ink">{confirm.question}</p>
                    <div className="flex gap-3">
                        <Button variant="solid" disabled={busy} onClick={() => onConfirm(asking)} className="flex-1 md:flex-none">
                            {busy ? "Saving…" : confirm.yes}
                        </Button>
                        <Button onClick={onDismiss} className="flex-1 md:flex-none">
                            {confirm.no}
                        </Button>
                    </div>
                </div>
            )}
            {error && (
                <p role="alert" className="text-meta text-danger">
                    {error}
                </p>
            )}

            <div className="flex flex-col gap-6 lg:flex-row lg:gap-12">
                <ul className="flex flex-wrap gap-4 lg:min-w-54 lg:shrink-0 lg:flex-nowrap" aria-label="Pieces">
                    {order.items.map((item) => (
                        <li key={item.workId} className="flex max-w-40 min-w-24 flex-col gap-2">
                            <Thumb src={item.image} width={96} height={120} />
                            <span className="text-meta text-ink">{item.title}</span>
                            <span className="text-meta text-muted tabular-nums">{formatKsh(item.price)}</span>
                        </li>
                    ))}
                </ul>

                <div className="flex flex-col gap-3 lg:w-80 lg:shrink-0">
                    <h3 className="text-meta font-medium text-muted">Contact</h3>
                    <p className="text-card leading-6 text-ink">
                        {order.customer.name}
                        <br />
                        <span className="tabular-nums">{formatKenyanPhone(order.customer.phone)}</span>
                        <br />
                        <span className="break-all">{order.customer.email}</span>
                        <br />
                        {deliveryLine(order.customer.area)}
                    </p>
                    <div className="flex gap-3 pt-2">
                        <Button href={whatsappLink(order)} variant="solid" target="_blank" rel="noopener noreferrer" className="flex-1 md:flex-none">
                            Message on WhatsApp
                        </Button>
                        <Button href={`mailto:${order.customer.email}?subject=${encodeURIComponent(`Your order ${order.number}`)}`} className="bg-canvas md:flex-none">
                            Email
                        </Button>
                    </div>
                </div>

                <div className="flex flex-1 flex-col gap-3">
                    <h3 className="text-meta font-medium text-muted">What happens next</h3>
                    <p className="text-note text-ink">{nextStep(order)}</p>
                    {/* On phones the row's actions sit here once it's open. */}
                    {moves[order.status].length > 0 && !asking && (
                        <div className="flex gap-6 lg:hidden">
                            {moves[order.status].map((move) => (
                                <button
                                    key={move.to}
                                    type="button"
                                    disabled={busy}
                                    onClick={() => onRequest(move.to)}
                                    className={`flex h-11 items-center ${textAction} ${move.primary ? "text-ink" : "text-muted"}`}
                                >
                                    {busy && move.primary ? "Saving…" : move.label}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
