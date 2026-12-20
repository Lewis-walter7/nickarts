import type { Metadata } from "next";
import { Cookie, DM_Sans, Zeyada } from "next/font/google";
import "./globals.css";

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
  metadataBase: new URL("https://nickarts.com"),
  title: {
    default: "NickArts | Premium Art Studio",
    template: "%s | NickArts Studio"
  },
  description: "Elite contemporary artistic vision. Transcend boundaries with museum-grade physical masterpieces and digital rarities in Nairobi, Kenya.",
  keywords: ["contemporary art", "Nairobi art studio", "abstract paintings", "digital art", "NickArts", "fine art Kenya"],
  authors: [{ name: "Wayne Otanga" }],
  creator: "Wayne Otanga",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://nickarts.com",
    siteName: "NickArts",
    title: "NickArts | Premium Art Studio",
    description: "Transcending the boundaries of physical and digital expression. Based in Nairobi, Kenya.",
    images: [
      {
        url: "/hero-art.png",
        width: 1200,
        height: 630,
        alt: "NickArts Contemporary Masterpiece",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "NickArts | Premium Art Studio",
    description: "Transcending the boundaries of physical and digital expression.",
    images: ["/hero-art.png"],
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
