import Button from "./Button";
import type { Work } from "@/lib/works";

// "I want this" while a piece is available; a quiet label once it is reserved or sold.
// Until the bag exists (plan Phase 5) the button opens the artwork page.
export default function ArtworkAction({ work, className }: { work: Work; className?: string }) {
    if (work.status !== "available") {
        return (
            <span className={`py-2.5 text-meta text-muted ${className ?? ""}`}>
                {work.status === "sold" ? "Sold" : "Reserved"}
            </span>
        );
    }

    return (
        <Button href={`/gallery/${work.id}`} className={className}>
            I want this
        </Button>
    );
}
