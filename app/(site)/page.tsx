import type { Metadata } from "next";
import Container from "../components/site/Container";
import WorksFeed from "../components/site/WorksFeed";
import { getWorks } from "@/lib/works";

// Always read fresh from the database (same as the old home page). Admin edits show up immediately.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
    title: { absolute: "NickWayne · Original paintings" },
    description: "Original paintings by NickWayne. Every piece is one of one.",
};

export default async function WorksPage() {
    const works = await getWorks();

    return (
        <Container>
            <p className="mt-12 max-w-story text-story text-ink md:mt-16">
                Original paintings by me. Every piece is one of one.
            </p>

            <div className="mt-12 md:mt-16">
                {works.length > 0 ? (
                    <WorksFeed works={works} />
                ) : (
                    <p className="text-story text-muted">New paintings are on their way.</p>
                )}
            </div>
        </Container>
    );
}
