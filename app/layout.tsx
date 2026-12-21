import type { Metadata } from "next";
import { Cookie, DM_Sans, Zeyada } from "next/font/google";
import "./globals.css";
import { site } from "@/lib/site";

// Redesign type: Zeyada for the signature only, Cookie for artwork titles only,
// DM Sans for everything else. Tokens that use these live in globals.css.
const zeyada = Zeyada({
  variable: "--font-zeyada",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

const cookie = Cookie({
  variable: "--font-cookie",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} · Original paintings`,
    template: `%s · ${site.name}`,
  },
  description: site.description,
  authors: [{ name: site.signature }],
  creator: site.signature,
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: site.name,
    title: `${site.name} · Original paintings`,
    description: site.description,
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} · Original paintings`,
    description: site.description,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${zeyada.variable} ${cookie.variable} ${dmSans.variable}`}>
      {/* Body uses the new canvas/ink defaults. Pages that haven't been redesigned yet
          get the old dark look from their layouts (public layout, admin layouts). */}
      <body className="antialiased bg-canvas text-ink overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
