import Image from "next/image";
import Link from "next/link";
import ArtworkAction from "./ArtworkAction";
import { cardMeta } from "@/lib/format";
import type { Work } from "@/lib/works";

// Standard piece on the Works page (design/SPEC.md §3, Works).
// Desktop: 368 × 440 frame, caption, full-width button below.
// Phone: full-width 420px-tall frame, caption on the left and button on the right.
export default function ArtworkCard({ work, priority = false }: { work: Work; priority?: boolean }) {
    const href = `/gallery/${work.id}`;
    const meta = cardMeta(work);

    return (
        <article className="flex flex-col">
            {/* The title link below is the accessible link; this one is for the mouse. */}
            <Link
                href={href}
                tabIndex={-1}
                aria-hidden="true"
                className="relative block h-[420px] overflow-hidden border border-hairline md:aspect-[368/440] md:h-auto"
            >
                <Image
                    src={work.images[0]}
                    alt=""
                    fill
                    priority={priority}
                    sizes="(min-width: 1280px) 368px, (min-width: 768px) 30vw, 100vw"
                    className="object-cover"
                />
            </Link>

            <div className="mt-4 flex items-end justify-between gap-4 md:flex-col md:items-stretch">
                <div className="flex min-w-0 flex-col gap-1">
                    <h2 className="text-card text-ink">
                        <Link href={href}>{work.title}</Link>
                    </h2>
                    {meta && <p className="text-meta text-muted">{meta}</p>}
                </div>
                <ArtworkAction id={work.id} status={work.status} hasPrice={Boolean(work.price)} className="shrink-0 md:w-full" />
            </div>
        </article>
    );
}
