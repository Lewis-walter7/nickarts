import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import Button from "../../../components/site/Button";
import ClearBag from "../../../components/site/ClearBag";
import Container from "../../../components/site/Container";
import { formatKsh } from "@/lib/format";
import { getOrderByToken } from "@/lib/orders";
import { whatsappUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
    title: "Your order",
    robots: { index: false, follow: false },
};

// Order confirmed (design/SPEC.md §3, Order confirmed). The link is the only key, so
// the page shows the order number, pieces and total, and no personal details.
export default async function OrderPage({ params }: { params: Promise<{ token: string }> }) {
    const { token } = await params;
    const order = await getOrderByToken(token);
    if (!order) notFound();

    const plural = order.items.length > 1;
    const pictures = order.items.filter((item) => item.image).slice(0, 2);

    const copy =
        order.status === "cancelled"
            ? {
                  heading: "This order was cancelled",
                  message: "The paintings are back on sale. If that's a surprise, message me on WhatsApp.",
                  totalLabel: "Total",
              }
            : order.status === "completed"
              ? {
                    heading: "Thank you",
                    message: `This order is complete. Enjoy your ${plural ? "paintings" : "painting"}.`,
                    totalLabel: "Total paid",
                }
              : {
                    heading: "Thank you",
                    message: `I'll message you on WhatsApp within a day to arrange payment and delivery, or a studio pickup. Every piece is one of one, so if someone got there first I'll let you know.`,
                    totalLabel: "Total due",
                };

    return (
        <Container>
            {order.status !== "cancelled" && <ClearBag ids={order.items.map((item) => item.workId)} />}
            <div className="mt-12 flex flex-col gap-12 md:mt-10 md:grid md:min-h-[600px] md:grid-cols-[minmax(0,584fr)_minmax(0,504fr)] md:items-center md:gap-16">
                <div className="flex flex-col gap-4 md:gap-5">
                    <p className="text-meta font-medium text-muted">Order {order.number}</p>
                    <h1 className="text-title font-medium tracking-heading text-ink">{copy.heading}</h1>
                    <p className="max-w-story text-story text-ink">{copy.message}</p>

                    <dl className="mt-5 flex w-full flex-col border-t border-hairline md:max-w-story">
                        {order.items.map((item) => (
                            <div key={item.workId} className="flex justify-between gap-6 border-b border-hairline py-3.5 text-meta">
                                <dt className="text-ink">{item.title}</dt>
                                <dd className="text-muted tabular-nums">{formatKsh(item.price)}</dd>
                            </div>
                        ))}
                        <div className="flex justify-between gap-6 pt-4 text-card font-medium text-ink">
                            <dt>{copy.totalLabel}</dt>
                            <dd className="tabular-nums">{formatKsh(order.total)}</dd>
                        </div>
                    </dl>

                    <div className="mt-3 flex flex-wrap gap-3">
                        <Button href="/">Keep browsing</Button>
                        {order.status === "cancelled" && (
                            <Button href={whatsappUrl(`Hi, about order ${order.number}.`)} target="_blank" rel="noopener noreferrer">
                                Message me
                            </Button>
                        )}
                    </div>
                </div>

                {pictures.length > 0 && (
                    <div className="flex items-end gap-4 md:gap-6">
                        {pictures.map((item, i) => (
                            <div
                                key={item.workId}
                                className={`relative flex-1 border border-hairline md:max-w-[240px] ${
                                    i === 0 ? "h-[220px] md:h-[340px]" : "h-[190px] md:h-[300px]"
                                }`}
                            >
                                <Image src={item.image!} alt={item.title} fill sizes="(min-width: 768px) 240px, 50vw" className="object-cover" />
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </Container>
    );
}
