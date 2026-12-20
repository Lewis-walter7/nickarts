import type { Metadata } from "next";
import TextPage, { TextSection } from "../../components/site/TextPage";

export const metadata: Metadata = {
    title: "Privacy",
    description: "What this site collects about you, and why.",
};

// Plain-language policy that describes what the site actually does. Nick should read
// it before launch; update it when the site starts collecting anything new.
export default function PrivacyPage() {
    return (
        <TextPage title="Privacy" updated="December 2026">
            <p className="text-story text-ink">
                This site collects as little about you as it can. Here is what it does collect, and why.
            </p>
            <TextSection title="What I collect">
                <p>
                    If you send a message through the contact form, I receive your name, email address and message. If
                    you buy a painting, I need your name, phone number and where to deliver it.
                </p>
                <p>Conversations on WhatsApp and Instagram are handled by those apps under their own privacy policies.</p>
            </TextSection>
            <TextSection title="How I use it">
                <p>
                    Only to reply to you, and to sell and deliver your painting. I don&apos;t sell your details or share
                    them with anyone for marketing.
                </p>
            </TextSection>
            <TextSection title="Who else handles it">
                <p>
                    The site runs on services that host it, store its data and images, and deliver contact-form messages
                    to my inbox. They process your details only to provide those services.
                </p>
            </TextSection>
            <TextSection title="Cookies">
                <p>
                    The site doesn&apos;t use advertising or tracking cookies. The only cookie it sets keeps me signed
                    in to the admin area. Your bag is saved in your own browser, not sent anywhere, until you check
                    out.
                </p>
            </TextSection>
            <TextSection title="Your choices">
                <p>
                    You can ask me what I hold about you, or ask me to delete it, by messaging me on WhatsApp or through
                    the contact page.
                </p>
            </TextSection>
        </TextPage>
    );
}
