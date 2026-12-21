import type { Metadata } from "next";
import TextPage, { TextSection } from "../../components/site/TextPage";

export const metadata: Metadata = {
    title: "Terms",
    description: "Buying a painting, delivery, commissions and copyright.",
};

// Plain-language terms. Nick should read and confirm these before launch.
export default function TermsPage() {
    return (
        <TextPage title="Terms" updated="December 2026">
            <TextSection title="The paintings">
                <p>
                    Every painting is an original. I photograph and describe each one as accurately as I can, but
                    colours can look slightly different on screens. If you&apos;re unsure about anything, ask me before
                    you buy.
                </p>
            </TextSection>
            <TextSection title="Prices and payment">
                <p>
                    Prices are in Kenyan shillings (KSh). Placing an order sets the painting aside for you; nothing is
                    charged online. I&apos;ll contact you to arrange payment, and the painting is yours once it&apos;s
                    paid for in full.
                </p>
            </TextSection>
            <TextSection title="Delivery">
                <p>
                    After you buy, I&apos;ll arrange delivery or a studio pickup with you. Any delivery cost is agreed
                    before you pay.
                </p>
            </TextSection>
            <TextSection title="Commissions">
                <p>
                    The subject, size, price and timing of a commission are agreed in writing before I start. A WhatsApp
                    message is fine.
                </p>
            </TextSection>
            <TextSection title="Copyright">
                <p>
                    Buying a painting gives you the painting, not the copyright. I keep the right to photograph the work
                    and share those photos, for example here and on Instagram. You&apos;re welcome to share photos of
                    the painting in your home.
                </p>
            </TextSection>
            <TextSection title="Changes">
                <p>I may update these terms. The date at the top shows when they last changed.</p>
            </TextSection>
        </TextPage>
    );
}
