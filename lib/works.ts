// Server-only: reads MongoDB. Use from server components and route handlers.
import { cache } from 'react';
import { isValidObjectId } from 'mongoose';
import dbConnect from '@/lib/db';
import GalleryWork, { type WorkStatus } from '@/models/GalleryWork';

/** A work as the public site uses it: plain data, safe to pass to client components. */
export interface Work {
    id: string;
    title: string;
    year: string;
    images: string[];
    description: string;
    price: number | null;
    medium: string | null;
    widthCm: number | null;
    heightCm: number | null;
    status: WorkStatus;
}

export interface WorkRecord {
    _id: { toString(): string };
    title: string;
    year: string;
    images?: string[];
    imageUrl?: string; // very old records stored a single image here
    description: string;
    price?: number | null;
    medium?: string | null;
    widthCm?: number | null;
    heightCm?: number | null;
    status?: WorkStatus | null;
    isSold?: boolean;
}

export function toWork(record: WorkRecord): Work {
    const images = record.images?.length ? record.images : record.imageUrl ? [record.imageUrl] : [];
    return {
        id: record._id.toString(),
        title: record.title,
        year: record.year,
        images,
        description: record.description,
        price: record.price ?? null,
        medium: record.medium ?? null,
        widthCm: record.widthCm ?? null,
        heightCm: record.heightCm ?? null,
        // Records saved before `status` existed only have isSold.
        status: record.status ?? (record.isSold ? 'sold' : 'available'),
    };
}

/**
 * All works, newest first. Works without an image are left out of the public site.
 * Cached per request so a page and its metadata share one database read.
 */
export const getWorks = cache(async (): Promise<Work[]> => {
    await dbConnect();
    const records = await GalleryWork.find({}).sort({ createdAt: -1 }).lean<WorkRecord[]>();
    return records.map(toWork).filter((work) => work.images.length > 0);
});

/**
 * One work by id, or null if the id is malformed or unknown. Wrapped in React's
 * cache() so the page and its metadata share a single database read per request.
 */
export const getWork = cache(async (id: string): Promise<Work | null> => {
    if (!isValidObjectId(id)) return null;
    await dbConnect();
    const record = await GalleryWork.findById(id).lean<WorkRecord>();
    if (!record) return null;
    const work = toWork(record);
    return work.images.length > 0 ? work : null;
});
