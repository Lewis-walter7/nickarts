import type { Metadata } from "next";
import TextPage, { TextSection } from "../../components/site/TextPage";
import InfoList from "../../components/site/InfoList";
import { site, whatsappUrl } from "@/lib/site";

export const metadata: Metadata = {
    title: "Press",
    description: "Interviews, features and images of Nick Wayne's paintings.",
};

export default function PressPage() {
    return (
        <TextPage title="Press">
            <p className="text-story text-ink">
                For interviews, features or high-resolution images of the work, message me directly.
            </p>
            <InfoList
                items={[
                    { label: "WhatsApp", value: "Message me", href: whatsappUrl("Hi Nick, I'm getting in touch about press.") },
                    { label: "Instagram", value: site.instagramHandle, href: site.instagramUrl },
                ]}
            />
            <div className="mt-6">
                <TextSection title="About the work">
                    <p>
                        My work starts with travel, lived experience and the pull of imagination. I gather moments from
                        different places and cultures and turn them into stories on canvas.
                    </p>
                    <p>Working in oil, acrylic and charcoal, each piece explores emotion, memory and connection.</p>
                </TextSection>
            </div>
        </TextPage>
    );
}
