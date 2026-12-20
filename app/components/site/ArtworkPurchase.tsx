"use client";

import { useRouter } from "next/navigation";
import Button from "./Button";
import { addToBag } from "./bag";
import { whatsappUrl } from "@/lib/site";
import type { WorkStatus } from "@/models/GalleryWork";

// The action under the price on the artwork page. Purchase puts the piece in the bag
// and goes straight to checkout. A piece without a price can't be bought online, so
// it gets a WhatsApp enquiry instead.
export default function ArtworkPurchase({
    id,
    title,
    status,
    hasPrice,
}: {
    id: string;
    title: string;
    status: WorkStatus;
    hasPrice: boolean;
}) {
    const router = useRouter();
    const external = { target: "_blank", rel: "noopener noreferrer" } as const;
    const sizing = "w-full md:w-auto";

    if (status === "available" && hasPrice) {
        return (
            <Button
                variant="solid"
                large
                onClick={() => {
                    addToBag(id);
                    router.push("/checkout");
                }}
                className={`${sizing} md:py-2.5`}
            >
                Purchase
            </Button>
        );
    }

    if (status === "available") {
        return (
            <Button
                variant="solid"
                large
                href={whatsappUrl(`Hi, I'm interested in "${title}". What's the price?`)}
                {...external}
                className={`${sizing} md:py-2.5`}
            >
                Ask about this piece
            </Button>
        );
    }

    if (status === "reserved") {
        return <p className="text-meta text-muted">Reserved</p>;
    }

    return (
        <div className="flex flex-col items-start gap-4">
            <p className="text-meta text-muted">Sold</p>
            <Button
                href={whatsappUrl(`Hi, I love "${title}". Do you have similar work available?`)}
                {...external}
                className={sizing}
            >
                Ask about similar work
            </Button>
        </div>
    );
}
