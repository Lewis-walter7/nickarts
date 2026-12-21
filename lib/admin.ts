// Server-only: data for the admin pages. Every function checks the session itself,
// because a layout's redirect does not stop a page's own data reads from running.
import { cache } from 'react';
import { isValidObjectId } from 'mongoose';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import dbConnect from '@/lib/db';
import { toWork, type Work, type WorkRecord } from '@/lib/works';
import GalleryWork from '@/models/GalleryWork';
import Order, { type OrderStatus } from '@/models/Order';

export async function requireAdmin() {
    const session = await getSession();
    if (!session?.userId) redirect('/admin/login');
    return session as { userId: string };
}

// ---------- Works ----------

/** Every work, newest first, including ones without a photo (the public site hides those). */
export async function getAdminWorks(): Promise<Work[]> {
    await requireAdmin();
    await dbConnect();
    const records = await GalleryWork.find({}).sort({ createdAt: -1 }).lean<WorkRecord[]>();
    return records.map(toWork);
}

export async function getAdminWork(id: string): Promise<Work | null> {
    await requireAdmin();
    if (!isValidObjectId(id)) return null;
    await dbConnect();
    const record = await GalleryWork.findById(id).lean<WorkRecord>();
    return record ? toWork(record) : null;
}

// ---------- Orders ----------

export interface AdminOrder {
    id: string;
    number: string;
    status: OrderStatus;
    createdAt: string;
    items: { workId: string; title: string; price: number; image: string | null }[];
    customer: { name: string; phone: string; email: string; area: string };
    total: number;
}

interface OrderRecord {
    _id: { toString(): string };
    number: string;
    status: OrderStatus;
    createdAt: Date;
    items: { work: { toString(): string }; title: string; price: number; image?: string }[];
    customer: { name: string; phone: string; email: string; area: string };
    total: number;
}

function toAdminOrder(record: OrderRecord): AdminOrder {
    return {
        id: record._id.toString(),
        number: record.number,
        status: record.status,
        createdAt: new Date(record.createdAt).toISOString(),
        items: record.items.map((item) => ({
            workId: item.work.toString(),
            title: item.title,
            price: item.price,
            image: item.image ?? null,
        })),
        customer: record.customer,
        total: record.total,
    };
}

export async function getAdminOrders(): Promise<AdminOrder[]> {
    await requireAdmin();
    await dbConnect();
    const records = await Order.find({}).sort({ createdAt: -1 }).limit(200).lean<OrderRecord[]>();
    return records.map(toAdminOrder);
}

/**
 * Orders waiting for Nick (pending), newest first. Used by the header count and the
 * phone banner on every admin page, so it is cached per request.
 */
export const getPendingOrders = cache(async (): Promise<AdminOrder[]> => {
    await requireAdmin();
    await dbConnect();
    const records = await Order.find({ status: 'pending' }).sort({ createdAt: -1 }).limit(50).lean<OrderRecord[]>();
    return records.map(toAdminOrder);
});
