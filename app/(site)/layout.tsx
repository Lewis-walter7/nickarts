import SiteHeader from "../components/site/SiteHeader";
import SiteFooter from "../components/site/SiteFooter";
import SiteToaster from "../components/site/SiteToaster";

// Layout for redesigned pages. Each page moves here from app/(public) as it is
// rebuilt (plan Phases 2–4); app/(public) keeps the legacy dark theme until then.
export default function SiteLayout({ children }: { children: React.ReactNode }) {
    return (
        // Column layout keeps the footer at the bottom of short pages.
        <div className="flex min-h-screen flex-col">
            <SiteHeader />
            <main className="flex-1">{children}</main>
            <SiteFooter />
            <SiteToaster />
        </div>
    );
}
