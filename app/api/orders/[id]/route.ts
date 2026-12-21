import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { setOrderStatus } from '@/lib/orders';
import { ORDER_STATUSES, type OrderStatus } from '@/models/Order';

// Change an order's status (admin). Cancelling releases its pieces; completing marks them sold.
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
    const session = await getSession();
    if (!session?.userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json().catch(() => ({}));
    const status = body?.status as OrderStatus;
    if (!ORDER_STATUSES.includes(status) || status === 'pending') {
        return NextResponse.json({ error: 'Invalid status.' }, { status: 400 });
    }

    const result = await setOrderStatus(id, status);
    if (!result.ok) return NextResponse.json({ error: result.error }, { status: 409 });
    return NextResponse.json({ success: true });
}
