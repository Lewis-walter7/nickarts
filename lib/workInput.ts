import { WORK_STATUSES, type WorkStatus } from '@/models/GalleryWork';

// Fields the admin API accepts when creating or updating a work. Anything else
// in the request body is ignored.
const EDITABLE_FIELDS = [
    'title',
    'category',
    'year',
    'images',
    'price',
    'description',
    'medium',
    'widthCm',
    'heightCm',
    'status',
    'isSold',
] as const;

function isStatus(value: unknown): value is WorkStatus {
    return typeof value === 'string' && (WORK_STATUSES as readonly string[]).includes(value);
}

/**
 * Picks the editable fields and keeps `status` and the legacy `isSold` flag in step:
 * setting status updates isSold, and toggling isSold (the old admin button) updates status.
 */
export function normalizeWorkInput(body: Record<string, unknown>): Record<string, unknown> {
    const input: Record<string, unknown> = {};
    for (const field of EDITABLE_FIELDS) {
        if (field in body) input[field] = body[field];
    }

    if (isStatus(input.status)) {
        input.isSold = input.status === 'sold';
    } else {
        delete input.status;
        if (typeof input.isSold === 'boolean') {
            input.status = input.isSold ? 'sold' : 'available';
        }
    }

    return input;
}
