import type { Metadata } from "next";
import Container from "../components/site/Container";
import WorksFeed from "../components/site/WorksFeed";
import { getWorksForSale } from "@/lib/works";

// Always read fresh from the database (same as the old home page). Admin edits show up immediately.
export const dynamic = "force-dynamic";

// Shared links show the newest painting. If the database is down, the page's error
// boundary handles it, so metadata falls back to the defaults instead of failing too.
export async function generateMetadata(): Promise<Metadata> {
    const newest = await getWorksForSale().then((works) => works[0], () => undefined);
    if (!newest) return {};
    const images = [{ url: newest.images[0], alt: newest.title }];
    return { openGraph: { images }, twitter: { images: [newest.images[0]] } };
}

export default async function WorksPage() {
    const works = await getWorksForSale();

    return (
        <Container>
            <h1 className="sr-only">Works</h1>
            <p className="mt-12 max-w-story text-story text-ink md:mt-16">
                Original paintings by me. Every piece is one of one.
            </p>

            <div className="mt-10">
                {works.length > 0 ? (
                    <WorksFeed works={works} />
                ) : (
                    <p className="text-story text-muted">New paintings are on their way.</p>
                )}
            </div>
        </Container>
    );
}
