import Button from "./Button";
import { whatsappUrl } from "@/lib/site";
import type { Work } from "@/lib/works";

// The action under the price on the artwork page.
// Until the bag and checkout exist (plan Phase 5), Purchase starts a WhatsApp
// message to Nick, which is how buying works on the current site.
export default function ArtworkPurchase({ work }: { work: Work }) {
    const external = { target: "_blank", rel: "noopener noreferrer" } as const;
    const sizing = "w-full md:w-auto";

    if (work.status === "available") {
        return (
            <Button
                variant="solid"
                large
                href={whatsappUrl(`Hi, I'd like to buy "${work.title}".`)}
                {...external}
                className={`${sizing} md:py-2.5`}
            >
                Purchase
            </Button>
        );
    }

    if (work.status === "reserved") {
        return <p className="text-meta text-muted">Reserved</p>;
    }

    return (
        <div className="flex flex-col items-start gap-4">
            <p className="text-meta text-muted">Sold</p>
            <Button
                href={whatsappUrl(`Hi, I love "${work.title}". Do you have similar work available?`)}
                {...external}
                className={sizing}
            >
                Ask about similar work
            </Button>
        </div>
    );
}
