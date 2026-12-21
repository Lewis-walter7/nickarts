"use client";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Container from "./Container";
import MobileMenu from "./MobileMenu";
import { bagAriaLabel, bagLabel, bagLink, navLinks } from "./navLinks";
import { openDrawerInstead, useBag } from "./bag";
import { site } from "@/lib/site";

// Header from design/SPEC.md. Desktop: signature + Works · About · Bag.
// Below 768px: signature + Menu · Bag, with Menu opening the full-screen menu.
// Bag opens the slide-over bag, except on /checkout where it is a plain link.
export default function SiteHeader() {
    const pathname = usePathname();
    const { count: bagCount } = useBag();
    const [menuOpen, setMenuOpen] = useState(false);
    const menuButtonRef = useRef<HTMLButtonElement>(null);
    const onCheckout = bagLink.isActive(pathname);
    const bagClick = onCheckout ? undefined : openDrawerInstead;

    const closeMenu = useCallback(() => {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
    }, []);

    const linkClass = (active: boolean) =>
        `transition-colors duration-150 hover:text-ink ${active ? "text-ink" : "text-muted"}`;

    return (
        <>
        <header>
            <Container className="pt-6 md:pt-10">
                <div className="flex h-8 items-center justify-between">
                    <Link
                        href="/"
                        aria-label={`${site.name}, home`}
                        className="font-signature text-signature text-ink"
                    >
                        {site.signature}
                    </Link>

                    <nav aria-label="Main" className="hidden items-center gap-8 text-meta font-medium md:flex">
                        {navLinks.map((link) => {
                            const active = link.isActive(pathname);
                            return (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    aria-current={active ? "page" : undefined}
                                    className={linkClass(active)}
                                >
                                    {link.label}
                                </Link>
                            );
                        })}
                        <Link
                            href={bagLink.href}
                            onClick={bagClick}
                            aria-label={bagAriaLabel(bagCount)}
                            aria-current={bagLink.isActive(pathname) ? "page" : undefined}
                            className={linkClass(bagLink.isActive(pathname))}
                        >
                            {bagLabel(bagCount)}
                        </Link>
                    </nav>

                    <div className="flex items-center gap-6 text-meta font-medium text-ink md:hidden">
                        <button
                            ref={menuButtonRef}
                            type="button"
                            onClick={() => setMenuOpen(true)}
                            aria-expanded={menuOpen}
                            aria-controls="mobile-menu"
                            className="relative cursor-pointer after:absolute after:-inset-x-2 after:-inset-y-3 after:content-['']"
                        >
                            Menu
                        </button>
                        <Link
                            href={bagLink.href}
                            onClick={bagClick}
                            aria-label={bagAriaLabel(bagCount)}
                            className="relative after:absolute after:-inset-x-2 after:-inset-y-3 after:content-['']"
                        >
                            {bagLabel(bagCount)}
                        </Link>
                    </div>
                </div>
            </Container>
        </header>

        <MobileMenu open={menuOpen} onClose={closeMenu} pathname={pathname} bagCount={bagCount} />
        </>
    );
}
