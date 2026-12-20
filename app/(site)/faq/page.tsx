import type { Metadata } from "next";
import Link from "next/link";
import TextPage from "../../components/site/TextPage";

export const metadata: Metadata = {
    title: "FAQ",
    description: "Buying a painting, commissions, delivery and studio visits.",
};

const questions: { q: string; a: React.ReactNode }[] = [
    {
        q: "How do I buy a painting?",
        a: "Add the painting to your bag and check out with your name, phone number and delivery area. That sets the painting aside for you. Nothing is charged online: I'll message you on WhatsApp to arrange payment and delivery, and the painting is yours once it's paid for.",
    },
    {
        q: "Are the paintings originals?",
        a: "Yes. Every painting on this site is an original, one of one, painted by me.",
    },
    {
        q: "Can I commission a painting?",
        a: "Yes. Message me with what you have in mind, the size you want and where it will hang, and we'll take it from there.",
    },
    {
        q: "How does delivery work?",
        a: "Once you've bought a painting I'll message you to arrange delivery or a pickup from the studio. If you're outside Kenya, ask me first and we'll work out shipping.",
    },
    {
        q: "Can I see a painting in person?",
        a: "Yes, studio visits are by appointment. Message me to set one up.",
    },
    {
        q: "What does Reserved mean?",
        a: "Someone has ordered that painting and we're arranging payment. If the sale doesn't go through it becomes available again.",
    },
];

export default function FaqPage() {
    return (
        <TextPage title="FAQ">
            <dl className="flex flex-col">
                {questions.map(({ q, a }) => (
                    <div key={q} className="flex flex-col gap-2 border-t border-hairline py-5 first:border-t-0 first:pt-1.5">
                        <dt className="text-card font-medium text-ink">{q}</dt>
                        <dd className="text-story text-ink">{a}</dd>
                    </div>
                ))}
            </dl>
            <p className="text-note text-muted">
                Something else?{" "}
                <Link href="/contact" className="text-ink underline underline-offset-4">
                    Get in touch
                </Link>
                .
            </p>
        </TextPage>
    );
}
