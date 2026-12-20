import type { Metadata } from "next";

export const metadata: Metadata = {
    title: { default: "Studio admin", template: "%s · Studio admin" },
    robots: { index: false, follow: false },
};

// The admin uses the site's tokens (design/SPEC.md §5); the root layout sets the
// canvas background, ink text and fonts.
export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
    return children;
}
