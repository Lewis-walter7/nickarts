import SiteHeader from "../components/site/SiteHeader";
import SiteFooter from "../components/site/SiteFooter";

// Layout for redesigned pages. Each page moves here from app/(public) as it is
// rebuilt (plan Phases 2–4); app/(public) keeps the legacy dark theme until then.
export default function SiteLayout({ children }: { children: React.ReactNode }) {
    return (
        <>
            <SiteHeader />
            <main>{children}</main>
            <SiteFooter />
        </>
    );
}
