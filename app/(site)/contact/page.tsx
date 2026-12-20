import type { Metadata } from "next";
import TextPage from "../../components/site/TextPage";
import InfoList from "../../components/site/InfoList";
import ContactForm from "../../components/site/ContactForm";
import { site, whatsappUrl } from "@/lib/site";

export const metadata: Metadata = {
    title: "Contact",
    description: "Message Nick Wayne about a painting, a commission or a studio visit.",
};

export default function ContactPage() {
    return (
        <TextPage title="Contact">
            <p className="text-story text-ink">
                The quickest way to reach me is WhatsApp. If you&apos;d rather write, leave a message below and
                I&apos;ll reply by email.
            </p>
            <InfoList
                items={[
                    { label: "WhatsApp", value: "Message me", href: whatsappUrl() },
                    { label: "Instagram", value: site.instagramHandle, href: site.instagramUrl },
                    { label: "Studio visits", value: "By appointment" },
                ]}
            />
            <div className="mt-6">
                <ContactForm />
            </div>
        </TextPage>
    );
}
