"use client";

import Container from "../components/site/Container";
import Button from "../components/site/Button";

// Shown when a redesigned page fails to load (e.g. the database is unreachable).
export default function SiteError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
    return (
        <Container>
            <div className="mt-12 flex max-w-story flex-col items-start gap-5 md:mt-16">
                <p className="text-story text-ink">The paintings didn&apos;t load this time.</p>
                <Button onClick={reset}>Try again</Button>
            </div>
        </Container>
    );
}
