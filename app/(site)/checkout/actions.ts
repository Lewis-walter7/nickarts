'use server';

import { isValidObjectId } from 'mongoose';
import dbConnect from '@/lib/db';
import { MAX_ORDER_ITEMS } from '@/lib/orders';
import { toWork, type WorkRecord } from '@/lib/works';
import GalleryWork from '@/models/GalleryWork';

export interface BagWork {
    id: string;
    title: string;
    price: number | null;
    widthCm: number | null;
    heightCm: number | null;
    image: string | null;
    /** False when the piece is reserved, sold, unpriced or gone. */
    buyable: boolean;
    /** The work was deleted. */
    missing?: boolean;
}

// Current details for the ids in a visitor's bag. Public data only.
// Ids that no longer exist come back as unbuyable placeholders so the bag can drop them.
export async function loadBagWorks(ids: string[]): Promise<BagWork[]> {
    const valid = [...new Set(ids)].filter((id) => typeof id === 'string' && isValidObjectId(id)).slice(0, MAX_ORDER_ITEMS);
    if (valid.length === 0) return [];

    await dbConnect();
    const records = await GalleryWork.find({ _id: { $in: valid } }).lean<WorkRecord[]>();
    const byId = new Map(records.map((record) => [record._id.toString(), toWork(record)]));

    return valid.map((id) => {
        const work = byId.get(id);
        if (!work) {
            return { id, title: 'A painting you saved', price: null, widthCm: null, heightCm: null, image: null, buyable: false, missing: true };
        }
        return {
            id,
            title: work.title,
            price: work.price,
            widthCm: work.widthCm,
            heightCm: work.heightCm,
            image: work.images[0] ?? null,
            buyable: work.status === 'available' && Boolean(work.price),
        };
    });
}
