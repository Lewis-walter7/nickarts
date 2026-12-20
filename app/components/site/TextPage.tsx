import Container from "./Container";

// Shared layout for the pages without a Paper frame (contact, press, FAQ, privacy,
// terms). It borrows the artwork/About grid: the heading sits in the 584 column and
// the text in the 504 column, so these pages line up with the designed ones.
export default function TextPage({
    title,
    updated,
    children,
}: {
    title: string;
    /** "Last updated" line under the heading, for the legal pages. */
    updated?: string;
    children: React.ReactNode;
}) {
    return (
        <Container>
            <div className="mt-12 flex flex-col gap-8 md:mt-16 md:grid md:grid-cols-[minmax(0,584fr)_minmax(0,504fr)] md:gap-16">
                <div className="flex flex-col gap-2">
                    <h1 className="text-title font-medium tracking-heading text-ink">{title}</h1>
                    {updated && <p className="text-meta text-muted">Last updated {updated}</p>}
                </div>
                <div className="flex max-w-story flex-col gap-5">{children}</div>
            </div>
        </Container>
    );
}

/** A titled block of body copy inside a TextPage (privacy, terms). */
export function TextSection({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <section className="flex flex-col gap-2 border-t border-hairline pt-5 first:border-t-0 first:pt-1.5">
            <h2 className="text-card font-medium text-ink">{title}</h2>
            <div className="flex flex-col gap-3 text-story text-ink">{children}</div>
        </section>
    );
}
