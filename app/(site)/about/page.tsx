import type { Metadata } from "next";
import Image from "next/image";
import Container from "../../components/site/Container";
import InfoList from "../../components/site/InfoList";
import { site, whatsappUrl } from "@/lib/site";
import { getWorks } from "@/lib/works";

export const metadata: Metadata = {
    title: "About",
    description: "Nick Wayne paints in oil, acrylic and charcoal. Every piece is an original.",
};

// Rebuilt at most every 10 minutes, so the fallback image follows new uploads.
export const revalidate = 600;

// Left panel: Nick's photo when there is one (site.portraitUrl), otherwise his newest
// painting, otherwise the empty surface panel from the frame.
async function getPanelImage(): Promise<{ src: string; caption: string } | null> {
    if (site.portraitUrl) return { src: site.portraitUrl, caption: "Nick in the studio" };
    try {
        const [newest] = await getWorks();
        return newest ? { src: newest.images[0], caption: newest.title } : null;
    } catch (error) {
        console.error("About: could not load works", error);
        return null;
    }
}

// About (design/SPEC.md §3, About; §4, Mobile About).
export default async function AboutPage() {
    const panel = await getPanelImage();
    const isPortrait = Boolean(site.portraitUrl);

    return (
        <Container>
            <div className="mt-6 flex flex-col gap-8 md:mt-10 md:grid md:grid-cols-[minmax(0,584fr)_minmax(0,504fr)] md:gap-16">
                <figure className="relative h-[380px] border border-hairline bg-surface md:aspect-[584/664] md:h-auto">
                    {panel && (
                        <div className={isPortrait ? "absolute inset-0" : "absolute inset-4 bottom-14"}>
                            <Image
                                src={panel.src}
                                alt={isPortrait ? "Nick Wayne in the studio" : panel.caption}
                                fill
                                priority
                                sizes="(min-width: 1280px) 584px, (min-width: 768px) 48vw, 100vw"
                                className={isPortrait ? "object-cover" : "object-contain"}
                            />
                        </div>
                    )}
                    {panel && (
                        <figcaption className="absolute bottom-6 left-6 text-meta text-muted">{panel.caption}</figcaption>
                    )}
                </figure>

                <div className="flex flex-col gap-4 md:justify-center md:gap-5">
                    <h1 className="text-title font-medium tracking-heading text-ink">About</h1>
                    <p className="max-w-story text-story text-ink">
                        My work starts with travel, lived experience and the pull of imagination. I gather moments from
                        different places and cultures and turn them into stories on canvas.
                    </p>
                    <p className="max-w-story text-story text-ink">
                        I work in oil, acrylic and charcoal. Every piece is an original, and I take on commissions.
                    </p>
                    <InfoList
                        className="mt-4 md:mt-5"
                        items={[
                            {
                                label: "Commissions",
                                value: "Message on WhatsApp",
                                href: whatsappUrl("Hi Nick, I'd like to talk about a commission."),
                            },
                            { label: "Studio visits", value: "By appointment" },
                            { label: "Instagram", value: "Follow new work", href: site.instagramUrl },
                        ]}
                    />
                </div>
            </div>
        </Container>
    );
}
