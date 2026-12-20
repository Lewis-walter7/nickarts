"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import Container from "./Container";
import { bagAriaLabel, bagLabel, bagLink, navLinks } from "./navLinks";
import { site, whatsappUrl } from "@/lib/site";

interface MobileMenuProps {
    open: boolean;
    onClose: () => void;
    pathname: string;
    bagCount: number;
}

// Full-screen menu from the "Mobile – Menu" frame. Transitions come in the
// interactivity phase; this version is complete and accessible without them.
export default function MobileMenu({ open, onClose, pathname, bagCount }: MobileMenuProps) {
    const dialogRef = useRef<HTMLDivElement>(null);
    const closeRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        if (!open) return;

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        closeRef.current?.focus();

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                onClose();
                return;
            }
            // Keep Tab inside the menu while it is open.
            if (event.key === "Tab" && dialogRef.current) {
                const focusable = dialogRef.current.querySelectorAll<HTMLElement>("a[href], button");
                const first = focusable[0];
                const last = focusable[focusable.length - 1];
                if (event.shiftKey && document.activeElement === first) {
                    event.preventDefault();
                    last.focus();
                } else if (!event.shiftKey && document.activeElement === last) {
                    event.preventDefault();
                    first.focus();
                }
            }
        };

        // The menu only exists below 768px; close it if the window grows past that.
        const desktop = window.matchMedia("(min-width: 768px)");
        const onResize = (event: MediaQueryListEvent) => {
            if (event.matches) onClose();
        };

        document.addEventListener("keydown", onKeyDown);
        desktop.addEventListener("change", onResize);
        return () => {
            document.body.style.overflow = previousOverflow;
            document.removeEventListener("keydown", onKeyDown);
            desktop.removeEventListener("change", onResize);
        };
    }, [open, onClose]);

    if (!open) return null;

    const linkClass = (active: boolean) => (active ? "text-ink" : "text-muted");

    return (
        <div
            id="mobile-menu"
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="fixed inset-0 z-50 overflow-y-auto bg-canvas md:hidden"
        >
            <Container className="flex min-h-full flex-col pt-6 pb-10">
                <div className="flex h-8 items-center justify-between">
                    <Link href="/" onClick={onClose} className="font-signature text-signature text-ink">
                        {site.signature}
                    </Link>
                    <button
                        ref={closeRef}
                        type="button"
                        onClick={onClose}
                        className="cursor-pointer text-meta font-medium text-ink"
                    >
                        Close
                    </button>
                </div>

                <nav aria-label="Main" className="mt-12 flex flex-col gap-3 text-menu font-medium tracking-heading">
                    {navLinks.map((link) => {
                        const active = link.isActive(pathname);
                        return (
                            <Link
                                key={link.href}
                                href={link.href}
                                onClick={onClose}
                                aria-current={active ? "page" : undefined}
                                className={linkClass(active)}
                            >
                                {link.label}
                            </Link>
                        );
                    })}
                    <Link
                        href={bagLink.href}
                        onClick={onClose}
                        aria-label={bagAriaLabel(bagCount)}
                        aria-current={bagLink.isActive(pathname) ? "page" : undefined}
                        className={linkClass(bagLink.isActive(pathname))}
                    >
                        {bagLabel(bagCount)}
                    </Link>
                </nav>

                <div className="mt-auto flex gap-8 border-t border-hairline pt-5 text-meta font-medium text-muted">
                    <a href={site.instagramUrl} target="_blank" rel="noopener noreferrer">
                        Instagram
                    </a>
                    <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer">
                        WhatsApp
                    </a>
                </div>
            </Container>
        </div>
    );
}
