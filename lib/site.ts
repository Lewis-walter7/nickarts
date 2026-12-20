// Site-wide facts used by the redesigned pages. Change them here, not in components.
export const site = {
    name: "NickWayne",
    // Text of the handwritten signature in the header (Zeyada).
    signature: "Nick Wayne",
    instagramUrl: "https://www.instagram.com/wayneotanga/",
    whatsappNumber: "254720013389",
};

export function whatsappUrl(message?: string) {
    const base = `https://wa.me/${site.whatsappNumber}`;
    return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
