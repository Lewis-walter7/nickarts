import ArtworkCard from "./ArtworkCard";
import WideArtwork from "./WideArtwork";
import { buildFeed } from "@/lib/feed";
import type { Work } from "@/lib/works";

// Spacing from the design: 24px between cards, 64px between grid rows,
// 96px between sections (a grid and a wide piece). Phones: one column, 48px apart.
export default function WorksFeed({ works }: { works: Work[] }) {
    const sections = buildFeed(works);
    let index = 0; // load the first few images eagerly, the rest lazily
    const nextPriority = () => index++ < 3;

    return (
        <div className="flex flex-col gap-12 md:gap-24">
            {sections.map((section) =>
                section.kind === "wide" ? (
                    <WideArtwork key={section.work.id} work={section.work} priority={nextPriority()} />
                ) : (
                    <div
                        key={section.works[0].id}
                        className="grid grid-cols-1 gap-12 md:grid-cols-3 md:gap-x-6 md:gap-y-16"
                    >
                        {section.works.map((work) => (
                            <ArtworkCard key={work.id} work={work} priority={nextPriority()} />
                        ))}
                    </div>
                ),
            )}
        </div>
    );
}
