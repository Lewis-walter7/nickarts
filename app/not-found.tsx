import SiteHeader from "./components/site/SiteHeader";
import SiteFooter from "./components/site/SiteFooter";
import NotFoundMessage from "./components/site/NotFoundMessage";

// URLs that match no route render with the root layout only, so this adds the site chrome itself.
export default function NotFound() {
    return (
        <>
            <SiteHeader />
            <main>
                <NotFoundMessage />
            </main>
            <SiteFooter />
        </>
    );
}
