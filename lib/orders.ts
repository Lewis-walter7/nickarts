// Server-only: orders, selling the paintings in them, and order emails.
import { randomBytes } from 'crypto';
import { isValidObjectId } from 'mongoose';
import dbConnect from '@/lib/db';
import { resend } from '@/lib/resend';
import { formatKsh } from '@/lib/format';
import { formatKenyanPhone, normalizeKenyanPhone } from '@/lib/phone';
import { site } from '@/lib/site';
import GalleryWork from '@/models/GalleryWork';
import Order, { type OrderStatus } from '@/models/Order';
import Counter from '@/models/Counter';

export const MAX_ORDER_ITEMS = 20;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// ---------- Input ----------

export interface OrderInput {
    workIds: string[];
    name: string;
    phone: string;
    email: string;
    area: string;
}

export type OrderField = 'name' | 'phone' | 'email' | 'area';

type ParseResult =
    | { ok: true; input: OrderInput }
    | { ok: false; error: string; fields?: Partial<Record<OrderField, string>> };

function text(value: unknown, max: number): string {
    return typeof value === 'string' ? value.trim().replace(/\s+/g, ' ').slice(0, max + 1) : '';
}

export function parseOrderInput(body: Record<string, unknown>): ParseResult {
    const ids = Array.isArray(body.workIds) ? body.workIds : [];
    const workIds = [...new Set(ids.filter((id): id is string => typeof id === 'string' && isValidObjectId(id)))];
    if (workIds.length === 0 || workIds.length > MAX_ORDER_ITEMS || workIds.length !== ids.length) {
        return { ok: false, error: 'Your bag is empty or out of date. Please refresh the page.' };
    }

    const name = text(body.name, 100);
    const rawPhone = text(body.phone, 30);
    const email = text(body.email, 200);
    const area = text(body.area, 120);
    const phone = normalizeKenyanPhone(rawPhone);

    const fields: Partial<Record<OrderField, string>> = {};
    if (!name || name.length > 100) fields.name = 'Please enter your name.';
    if (!phone) fields.phone = 'Please enter a Kenyan mobile number, like 0712\u00a0345\u00a0678.';
    if (!email || email.length > 200 || !EMAIL_PATTERN.test(email)) fields.email = 'Please enter a valid email address.';
    if (!area || area.length > 120) fields.area = 'Please tell me where to deliver.';

    if (Object.keys(fields).length > 0) {
        return { ok: false, error: Object.values(fields)[0]!, fields };
    }
    return { ok: true, input: { workIds, name, phone: phone!, email, area } };
}

// ---------- Placing an order ----------

export type PlaceOrderResult =
    | { ok: true; token: string; number: string }
    | { ok: false; unavailable: string[] };

interface OrderedWork {
    _id: { toString(): string };
    title: string;
    price?: number | null;
    images?: string[];
    imageUrl?: string;
}

// Still for sale: available, or saved before `status` existed and not sold. "reserved"
// is gone, but records saved while it existed count as available.
const FOR_SALE = {
    $or: [{ status: { $in: ['available', 'reserved'] } }, { status: null, isSold: { $ne: true } }],
};

// Placing an order doesn't hold the painting: it stays on the site until Nick confirms
// an order for it. Each piece is sold with one atomic findOneAndUpdate, so two orders
// can never both get the same painting; the second confirm fails instead.
async function sellWorks(ids: string[]): Promise<{ ok: true } | { ok: false; titles: string[] }> {
    const sold: string[] = [];
    const missing: string[] = [];
    for (const id of ids) {
        const work = await GalleryWork.findOneAndUpdate({ _id: id, ...FOR_SALE }, { $set: { status: 'sold', isSold: true } });
        if (work) sold.push(id);
        else missing.push(id);
    }
    if (missing.length === 0) return { ok: true };
    await relistWorks(sold);
    const gone = await GalleryWork.find({ _id: { $in: missing } }, { title: 1 }).lean<{ title: string }[]>();
    return { ok: false, titles: gone.map((work) => work.title) };
}

async function relistWorks(ids: string[]) {
    if (ids.length === 0) return;
    await GalleryWork.updateMany({ _id: { $in: ids }, status: 'sold' }, { $set: { status: 'available', isSold: false } });
}

async function nextOrderNumber(): Promise<string> {
    const counter = await Counter.findOneAndUpdate(
        { _id: 'order' },
        { $inc: { seq: 1 } },
        { upsert: true, new: true }
    ).lean<{ seq: number }>();
    return `NW-${String(counter!.seq).padStart(4, '0')}`;
}

export async function placeOrder(input: OrderInput): Promise<PlaceOrderResult> {
    await dbConnect();

    const works = await GalleryWork.find({ _id: { $in: input.workIds }, price: { $gt: 0 }, ...FOR_SALE }).lean<OrderedWork[]>();
    const found = new Set(works.map((work) => work._id.toString()));
    const unavailable = input.workIds.filter((id) => !found.has(id));
    if (unavailable.length > 0) return { ok: false, unavailable };

    // Keep the bag's order rather than the database's.
    const byId = new Map(works.map((work) => [work._id.toString(), work]));
    const items = input.workIds.map((id) => {
        const work = byId.get(id)!;
        return { work: work._id, title: work.title, price: work.price!, image: work.images?.[0] ?? work.imageUrl };
    });
    const order = await Order.create({
        token: randomBytes(24).toString('base64url'),
        number: await nextOrderNumber(),
        items,
        customer: { name: input.name, phone: input.phone, email: input.email, area: input.area },
        total: items.reduce((sum, item) => sum + item.price, 0),
    });

    await sendOrderEmails(order.toObject());
    return { ok: true, token: order.token, number: order.number };
}

// ---------- Emails ----------

interface OrderForEmail {
    number: string;
    token: string;
    items: { title: string; price: number }[];
    customer: { name: string; phone: string; email: string; area: string };
    total: number;
}

// Plain-text emails: nothing the buyer typed is ever rendered as HTML.
// Failures are logged, never thrown: the order already exists.
async function sendOrderEmails(order: OrderForEmail) {
    const from = process.env.CONTACT_FROM_EMAIL;
    const nickInbox = process.env.ORDERS_EMAIL ?? process.env.CONTACT_EMAIL;
    const lines = order.items.map((item) => `- ${item.title}: ${formatKsh(item.price)}`).join('\n');
    const firstName = order.customer.name.split(' ')[0];
    const whatsappBuyer = `https://wa.me/${order.customer.phone.replace('+', '')}?text=${encodeURIComponent(
        `Hi ${firstName}, it's Nick. Thanks for order ${order.number}! Let's arrange payment and delivery.`
    )}`;

    const sends: Promise<unknown>[] = [];

    if (nickInbox) {
        sends.push(
            resend.emails.send({
                from: from ?? `${site.name} <onboarding@resend.dev>`,
                to: [nickInbox],
                replyTo: order.customer.email,
                subject: `New order ${order.number}: ${formatKsh(order.total)}`,
                text: [
                    `New order ${order.number}`,
                    '',
                    lines,
                    `Total due: ${formatKsh(order.total)}`,
                    '',
                    `Name: ${order.customer.name}`,
                    `Phone: ${formatKenyanPhone(order.customer.phone)}`,
                    `Email: ${order.customer.email}`,
                    `Delivery area: ${order.customer.area}`,
                    '',
                    `Message them on WhatsApp: ${whatsappBuyer}`,
                    `Manage orders: ${site.url}/admin/orders`,
                    '',
                    'The paintings stay on the site until you confirm the order. Confirming marks them sold and takes them off.',
                ].join('\n'),
            })
        );
    } else {
        console.error('Orders: ORDERS_EMAIL / CONTACT_EMAIL is not set, so Nick was not emailed about', order.number);
    }

    // Resend's shared onboarding sender only reaches the account owner, so the buyer's
    // receipt needs CONTACT_FROM_EMAIL on a verified domain.
    if (from) {
        sends.push(
            resend.emails.send({
                from,
                to: [order.customer.email],
                ...(nickInbox ? { replyTo: nickInbox } : {}),
                subject: `Your order ${order.number}`,
                text: [
                    `Hi ${firstName},`,
                    '',
                    `Thank you for your order. I'll message you on WhatsApp to arrange payment and delivery or a studio pickup. Every piece is one of one, so if someone got there first I'll let you know.`,
                    '',
                    lines,
                    `Total due: ${formatKsh(order.total)}`,
                    '',
                    `Your order: ${site.url}/order/${order.token}`,
                    '',
                    site.signature,
                ].join('\n'),
            })
        );
    }

    const results = await Promise.allSettled(sends);
    for (const result of results) {
        if (result.status === 'rejected') console.error('Order email failed:', result.reason);
        else if ((result.value as { error?: unknown })?.error) console.error('Order email failed:', (result.value as { error: unknown }).error);
    }
}

// ---------- Reading and updating ----------

export interface PublicOrder {
    number: string;
    status: OrderStatus;
    items: { workId: string; title: string; price: number; image: string | null }[];
    total: number;
}

const TOKEN_PATTERN = /^[A-Za-z0-9_-]{32}$/;

/** The order behind a confirmation link, without any personal details. */
export async function getOrderByToken(token: string): Promise<PublicOrder | null> {
    if (!TOKEN_PATTERN.test(token)) return null;
    await dbConnect();
    const order = await Order.findOne({ token }).lean<{
        number: string;
        status: OrderStatus;
        items: { work: { toString(): string }; title: string; price: number; image?: string }[];
        total: number;
    }>();
    if (!order) return null;
    return {
        number: order.number,
        status: order.status,
        items: order.items.map((item) => ({
            workId: item.work.toString(),
            title: item.title,
            price: item.price,
            image: item.image ?? null,
        })),
        total: order.total,
    };
}

// Allowed moves. Completed and cancelled are final: reopening an order could sell a
// painting twice.
const TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
    pending: ['confirmed', 'completed', 'cancelled'],
    confirmed: ['completed', 'cancelled'],
    completed: [],
    cancelled: [],
};

// What each move does to the paintings: leaving "pending" for confirmed or completed
// sells them (off the site); cancelling a confirmed order puts them back on sale.
export async function setOrderStatus(id: string, status: OrderStatus) {
    if (!isValidObjectId(id)) return { ok: false as const, error: 'Order not found.' };
    await dbConnect();

    const from = (Object.keys(TRANSITIONS) as OrderStatus[]).filter((s) => TRANSITIONS[s].includes(status));
    // Returns the order as it was, so we know which move this was.
    const before = await Order.findOneAndUpdate(
        { _id: id, status: { $in: from } },
        { $set: { status } }
    ).lean<{ status: OrderStatus; items: { work: { toString(): string } }[] }>();
    if (!before) return { ok: false as const, error: "That order can't be changed to this status." };

    const workIds = before.items.map((item) => item.work.toString());
    if (before.status === 'pending' && status !== 'cancelled') {
        const sold = await sellWorks(workIds);
        if (!sold.ok) {
            await Order.updateOne({ _id: id, status }, { $set: { status: 'pending' } });
            const names = sold.titles.length > 0 ? sold.titles.join(', ') : 'A piece in this order';
            return {
                ok: false as const,
                error: `${names} ${sold.titles.length === 1 || sold.titles.length === 0 ? 'has' : 'have'} already sold. Cancel this order and let the buyer know.`,
            };
        }
    } else if (before.status === 'confirmed' && status === 'cancelled') {
        await relistWorks(workIds);
    }
    return { ok: true as const };
}
