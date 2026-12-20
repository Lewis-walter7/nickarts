import Image from "next/image";
import Link from "next/link";
import ArtworkAction from "./ArtworkAction";
import { cardMeta } from "@/lib/format";
import type { Work } from "@/lib/works";

// Wide piece (twice as wide as tall or more) on its own full-width row, like
// Mvua ya Rangi in the design: caption on the left, button on the right lined
// up with the third grid column.
export default function WideArtwork({ work, priority = false }: { work: Work; priority?: boolean }) {
    const href = `/gallery/${work.id}`;
    const meta = cardMeta(work);

    return (
        <article className="flex flex-col">
            <Link
                href={href}
                tabIndex={-1}
                aria-hidden="true"
                className="relative block h-[200px] overflow-hidden border border-hairline md:aspect-[1152/440] md:h-auto"
            >
                <Image
                    src={work.images[0]}
                    alt=""
                    fill
                    priority={priority}
                    sizes="(min-width: 1280px) 1152px, 100vw"
                    className="object-cover"
                />
            </Link>

            <div className="mt-4 flex items-end justify-between gap-4 md:items-start">
                <div className="flex min-w-0 flex-col gap-1">
                    <h2 className="text-card text-ink">
                        <Link href={href}>{work.title}</Link>
                    </h2>
                    {meta && <p className="text-meta text-muted">{meta}</p>}
                </div>
                <ArtworkAction id={work.id} status={work.status} hasPrice={Boolean(work.price)} className="shrink-0 md:w-[calc((100%-3rem)/3)]" />
            </div>
        </article>
    );
}
