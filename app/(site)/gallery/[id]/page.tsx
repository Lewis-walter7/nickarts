import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Container from "../../../components/site/Container";
import ArtworkImages from "../../../components/site/ArtworkImages";
import ArtworkPurchase from "../../../components/site/ArtworkPurchase";
import { formatKsh, specLine } from "@/lib/format";
import { getWork } from "@/lib/works";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { id } = await params;
    const work = await getWork(id);
    if (!work) return { title: "Not found" };

    const description = work.description.length > 160 ? `${work.description.slice(0, 157)}…` : work.description;
    return {
        title: work.title,
        description,
        openGraph: { title: work.title, description, images: [{ url: work.images[0], alt: work.title }] },
        twitter: { card: "summary_large_image", title: work.title, description, images: [work.images[0]] },
    };
}

function BackLink({ className }: { className?: string }) {
    return (
        <Link
            href="/"
            className={`text-meta font-medium text-muted transition-colors duration-150 after:absolute after:-inset-x-2 after:-inset-y-3 after:content-[''] hover:text-ink ${className ?? ""}`}
        >
            ← All works
        </Link>
    );
}

// Artwork page (design/SPEC.md §3, Artwork). Desktop: painting on the left, and on
// the right a column the same height with the back link pinned to the top and the
// title, story, price and action centred against the painting. Phones: one column.
export default async function ArtworkPage({ params }: Props) {
    const { id } = await params;
    const work = await getWork(id);
    if (!work) notFound();

    return (
        <Container>
            <div className="mt-6 md:mt-10 md:grid md:grid-cols-[minmax(0,584fr)_minmax(0,504fr)] md:gap-16">
                <div className="flex flex-col gap-3">
                    <BackLink className="relative self-start md:hidden" />
                    <ArtworkImages images={work.images} title={work.title} />
                </div>

                {/* 504/664 makes this column exactly as tall as the 584/664 painting (thumbnails
                    excluded), so the text centres on the painting. A long story still grows it. */}
                <div className="relative mt-6 flex flex-col gap-4 md:mt-0 md:aspect-[504/664] md:justify-center md:gap-5 md:self-start md:py-12">
                    <BackLink className="absolute top-0 left-0 hidden md:block" />

                    <h1 className="font-title text-title text-ink">{work.title}</h1>

                    <p className="max-w-story whitespace-pre-line text-story text-ink">{work.description}</p>

                    <div className="flex flex-col gap-1 pt-2">
                        {work.price !== null && <p className="text-card text-ink">{formatKsh(work.price)}</p>}
                        <p className="text-meta text-muted">{specLine(work)}</p>
                    </div>

                    <div className="pt-2 md:pt-4">
                        <ArtworkPurchase id={work.id} title={work.title} status={work.status} hasPrice={work.price !== null && work.price > 0} />
                    </div>
                </div>
            </div>
        </Container>
    );
}
