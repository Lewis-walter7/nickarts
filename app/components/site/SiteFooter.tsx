import Link from "next/link";
import Container from "./Container";
import { site, whatsappUrl } from "@/lib/site";

// Footer from the Works frame: hairline rule, © on the left, social links on the right.
// The secondary pages (contact, press, FAQ, legal) live here instead of the header.
const secondaryLinks = [
    { label: "Contact", href: "/contact" },
    { label: "Press", href: "/press" },
    { label: "FAQ", href: "/faq" },
    { label: "Privacy", href: "/privacy" },
    { label: "Terms", href: "/terms" },
];

export default function SiteFooter() {
    const year = new Date().getFullYear();
    const linkClass = "transition-colors duration-150 hover:text-ink";

    return (
        <footer className="mt-24">
            <Container>
                <div className="flex flex-col gap-4 border-t border-hairline pt-6 pb-14 text-meta text-muted md:flex-row md:items-start md:justify-between">
                    <div className="flex flex-wrap gap-x-6 gap-y-2">
                        <span>
                            © {year} {site.name}
                        </span>
                        {secondaryLinks.map((link) => (
                            <Link key={link.href} href={link.href} className={linkClass}>
                                {link.label}
                            </Link>
                        ))}
                    </div>
                    <div className="flex gap-8">
                        <a href={site.instagramUrl} target="_blank" rel="noopener noreferrer" className={linkClass}>
                            Instagram
                        </a>
                        <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className={linkClass}>
                            WhatsApp
                        </a>
                    </div>
                </div>
            </Container>
        </footer>
    );
}
