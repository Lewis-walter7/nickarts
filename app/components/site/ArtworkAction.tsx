"use client";

import { useEffect, useRef, useState } from "react";
import Button from "./Button";
import { openDrawerInstead, useBag } from "./bag";
import type { WorkStatus } from "@/models/GalleryWork";

// Works page action. Available: "I want this" adds the piece to the bag, then the
// button becomes "In your bag", which opens checkout. A piece without a price can't
// be bought online, so its button opens the artwork page (WhatsApp enquiry there).
// Reserved or sold: a quiet label.
export default function ArtworkAction({
    id,
    status,
    hasPrice,
    className,
}: {
    id: string;
    status: WorkStatus;
    hasPrice: boolean;
    className?: string;
}) {
    const { has, add } = useBag();
    // "I want this" (a button) becomes "In your bag" (a link). Move keyboard focus to the
    // link so it isn't lost when the button disappears.
    const linkRef = useRef<HTMLAnchorElement>(null);
    const [justAdded, setJustAdded] = useState(false);
    useEffect(() => {
        if (justAdded) linkRef.current?.focus();
    }, [justAdded]);

    if (status !== "available") {
        return (
            <span className={`py-2.5 text-meta text-muted ${className ?? ""}`}>
                {status === "sold" ? "Sold" : "Reserved"}
            </span>
        );
    }

    if (!hasPrice) {
        return (
            <Button href={`/gallery/${id}`} className={className}>
                I want this
            </Button>
        );
    }

    if (has(id)) {
        return (
            <Button ref={linkRef} href="/checkout" onClick={openDrawerInstead} className={`border-ink ${className ?? ""}`}>
                In your bag
            </Button>
        );
    }

    return (
        <Button
            onClick={() => {
                add(id);
                setJustAdded(true);
            }}
            className={className}
        >
            I want this
        </Button>
    );
}
