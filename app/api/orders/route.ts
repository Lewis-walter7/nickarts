import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import dbConnect from '@/lib/db';
import { parseOrderInput, placeOrder } from '@/lib/orders';
import { clientIp, rateLimit } from '@/lib/rateLimit';
import Order from '@/models/Order';

// Place an order (public). Prices come from the database, never from the request.
export async function POST(req: Request) {
    if (!rateLimit(`orders:${clientIp(req)}`, 5, 10 * 60 * 1000)) {
        return NextResponse.json(
            { error: 'Too many attempts in a short time. Please try again later, or message me on WhatsApp.' },
            { status: 429 }
        );
    }

    let body: Record<string, unknown>;
    try {
        body = await req.json();
    } catch {
        return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
    }

    // Honeypot: a hidden field people never fill in.
    if (typeof body.company === 'string' && body.company.trim() !== '') {
        return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
    }

    const parsed = parseOrderInput(body);
    if (!parsed.ok) {
        return NextResponse.json({ error: parsed.error, fields: parsed.fields }, { status: 400 });
    }

    try {
        const result = await placeOrder(parsed.input);
        if (!result.ok) {
            return NextResponse.json(
                {
                    error: 'Someone else got there first: a piece in your bag is no longer available. It has been marked below.',
                    unavailable: result.unavailable,
                },
                { status: 409 }
            );
        }
        return NextResponse.json({ token: result.token, number: result.number }, { status: 201 });
    } catch (error) {
        console.error('Orders API error:', error);
        return NextResponse.json(
            { error: "Your order didn't go through. Please try again, or message me on WhatsApp." },
            { status: 500 }
        );
    }
}

// List orders (admin), newest first.
export async function GET() {
    const session = await getSession();
    if (!session?.userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    await dbConnect();
    const orders = await Order.find({}).sort({ createdAt: -1 }).limit(200).lean();
    return NextResponse.json({ orders });
}
