export interface NavLink {
    label: string;
    href: string;
    isActive: (pathname: string) => boolean;
}

export const navLinks: NavLink[] = [
    { label: "Works", href: "/", isActive: (p) => p === "/" || p.startsWith("/gallery") },
    { label: "About", href: "/about", isActive: (p) => p.startsWith("/about") },
];

export const bagLink = {
    href: "/checkout",
    isActive: (p: string) => p.startsWith("/checkout"),
};

/** "Bag" when empty, "Bag (2)" otherwise. */
export function bagLabel(count: number) {
    return count > 0 ? `Bag (${count})` : "Bag";
}

export function bagAriaLabel(count: number) {
    return count === 1 ? "Bag, 1 painting" : `Bag, ${count} paintings`;
}
