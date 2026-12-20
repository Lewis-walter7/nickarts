// Site-wide facts used by the redesigned pages. Change them here, not in components.
export const site = {
    name: "NickWayne",
    // Text of the handwritten signature in the header (Zeyada).
    signature: "Nick Wayne",
    // Public address of the site. Set NEXT_PUBLIC_SITE_URL if the domain changes.
    url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://nickarts.com",
    description: "Original paintings by Nick Wayne. Every piece is one of one.",
    instagramUrl: "https://www.instagram.com/wayneotanga/",
    instagramHandle: "@wayneotanga",
    whatsappNumber: "254720013389",
    // A real photo of Nick for the About page. Until there is one, About shows his newest painting.
    portraitUrl: null as string | null,
};

export function whatsappUrl(message?: string) {
    const base = `https://wa.me/${site.whatsappNumber}`;
    return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
