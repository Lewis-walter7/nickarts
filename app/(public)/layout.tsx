import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function PublicLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        // Legacy dark theme, kept until each public page is redesigned (see design/SPEC.md).
        // Remove this wrapper once every page uses the new canvas/ink styles.
        <div className="legacy-theme">
            <Navbar />
            {children}
            <Footer />
        </div>
    );
}
