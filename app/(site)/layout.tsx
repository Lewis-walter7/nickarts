import SiteHeader from "../components/site/SiteHeader";
import SiteFooter from "../components/site/SiteFooter";
import SiteToaster from "../components/site/SiteToaster";
import BagDrawer from "../components/site/BagDrawer";

// Layout for redesigned pages. Each page moves here from app/(public) as it is
// rebuilt (plan Phases 2–4); app/(public) keeps the legacy dark theme until then.
export default function SiteLayout({ children }: { children: React.ReactNode }) {
    return (
        // Column layout keeps the footer at the bottom of short pages.
        <div data-site className="flex min-h-screen flex-col">
            <a
                href="#main"
                className="sr-only rounded-ui bg-ink px-4 py-2 text-meta font-medium text-canvas focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50"
            >
                Skip to content
            </a>
            <SiteHeader />
            <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
                {children}
            </main>
            <SiteFooter />
            <BagDrawer />
            <SiteToaster />
        </div>
    );
}
