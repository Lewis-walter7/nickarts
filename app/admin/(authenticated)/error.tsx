"use client";

import Button from "../../components/site/Button";
import Container from "../../components/site/Container";

// Shown when an admin page can't load its data (usually the database connection).
export default function AdminError({ reset }: { error: Error; reset: () => void }) {
    return (
        <Container className="mt-12">
            <div className="flex max-w-story flex-col items-start gap-5">
            <h1 className="text-title font-medium tracking-heading text-ink">This page didn&apos;t load</h1>
            <p className="text-story text-ink">Usually that&apos;s the connection. Nothing you saved has been lost.</p>
            <Button variant="solid" onClick={reset}>
                Try again
                </Button>
            </div>
        </Container>
    );
}
