import Link from "next/link";
import Container from "./Container";

// Body of the 404 page, shared by app/not-found.tsx and app/(site)/not-found.tsx.
export default function NotFoundMessage() {
    return (
        <Container>
            <div className="mt-12 flex flex-col gap-5 md:mt-16">
                <h1 className="max-w-story text-story text-ink">This page isn&apos;t here, or the painting has moved.</h1>
                <Link href="/" className="text-meta font-medium text-muted transition-colors duration-150 hover:text-ink">
                    ← All works
                </Link>
            </div>
        </Container>
    );
}
