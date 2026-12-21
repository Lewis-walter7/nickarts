"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Container from "../site/Container";
import { useSignOut } from "./useSignOut";
import { site } from "@/lib/site";

// Admin header from design/SPEC.md §5. Desktop: signature + "Studio admin", and
// Works · Orders (n) · View site ↗ · Sign out. Phone: signature + "Admin", and Menu.
// The work form has its own phone header (Cancel · Add work · Save), so this one
// steps aside there below 768px.

const links = [
    { label: "Works", href: "/admin", isActive: (p: string) => p === "/admin" || p.startsWith("/admin/works") },
    { label: "Orders", href: "/admin/orders", isActive: (p: string) => p.startsWith("/admin/orders") },
];

function ordersLabel(count: number) {
    return count > 0 ? `Orders (${count})` : "Orders";
}

function ordersAria(count: number) {
    if (count === 0) return undefined;
    return `Orders, ${count} waiting`;
}

export default function AdminHeader({ pendingCount }: { pendingCount: number }) {
    const pathname = usePathname();
    const { signOut, signingOut } = useSignOut();
    const [menuOpen, setMenuOpen] = useState(false);
    const menuButtonRef = useRef<HTMLButtonElement>(null);
    const onWorkForm = pathname.startsWith("/admin/works/");

    const closeMenu = useCallback(() => {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
    }, []);

    const linkClass = (active: boolean) =>
        `transition-colors duration-150 hover:text-ink ${active ? "text-ink" : "text-muted"}`;

    return (
        <header className={onWorkForm ? "hidden md:block" : undefined}>
            <Container className="pt-6 md:pt-10">
                <div className="flex h-11 items-center justify-between md:h-8">
                    <div className="flex items-baseline gap-3 md:gap-4">
                        <Link href="/admin" className="font-signature text-signature text-ink" aria-label={`${site.name} studio admin, works`}>
                            {site.signature}
                        </Link>
                        <span className="text-meta font-medium text-muted">
                            <span className="md:hidden">Admin</span>
                            <span className="hidden md:inline">Studio admin</span>
                        </span>
                    </div>

                    <nav aria-label="Admin" className="hidden items-center gap-8 text-meta font-medium md:flex">
                        {links.map((link) => {
                            const active = link.isActive(pathname);
                            const isOrders = link.href === "/admin/orders";
                            return (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    aria-current={active ? "page" : undefined}
                                    aria-label={isOrders ? ordersAria(pendingCount) : undefined}
                                    className={linkClass(active)}
                                >
                                    {isOrders ? ordersLabel(pendingCount) : link.label}
                                </Link>
                            );
                        })}
                        <a href="/" target="_blank" rel="noopener" className={linkClass(false)}>
                            View site <span aria-hidden="true">↗</span>
                            <span className="sr-only">(opens in a new tab)</span>
                        </a>
                        <button type="button" onClick={signOut} disabled={signingOut} className={`cursor-pointer ${linkClass(false)}`}>
                            {signingOut ? "Signing out…" : "Sign out"}
                        </button>
                    </nav>

                    <button
                        ref={menuButtonRef}
                        type="button"
                        onClick={() => setMenuOpen(true)}
                        aria-expanded={menuOpen}
                        aria-controls="admin-menu"
                        className="-mr-3 flex h-11 cursor-pointer items-center px-3 text-meta font-medium text-ink md:hidden"
                    >
                        Menu
                        {pendingCount > 0 && <span className="sr-only">, {pendingCount} new orders</span>}
                    </button>
                </div>
            </Container>

            <AdminMenu
                open={menuOpen}
                onClose={closeMenu}
                pathname={pathname}
                pendingCount={pendingCount}
                onSignOut={signOut}
                signingOut={signingOut}
            />
        </header>
    );
}

interface AdminMenuProps {
    open: boolean;
    onClose: () => void;
    pathname: string;
    pendingCount: number;
    onSignOut: () => void;
    signingOut: boolean;
}

// Full-screen phone menu, built like the site's menu (design/SPEC.md §2, Mobile menu).
function AdminMenu({ open, onClose, pathname, pendingCount, onSignOut, signingOut }: AdminMenuProps) {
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
            id="admin-menu"
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="fixed inset-0 z-50 overflow-y-auto bg-canvas md:hidden"
        >
            <Container className="flex min-h-full flex-col pt-6 pb-10">
                <div className="flex h-11 items-center justify-between">
                    <div className="flex items-baseline gap-3">
                        <span className="font-signature text-signature text-ink">{site.signature}</span>
                        <span className="text-meta font-medium text-muted">Admin</span>
                    </div>
                    <button
                        ref={closeRef}
                        type="button"
                        onClick={onClose}
                        className="-mr-3 flex h-11 cursor-pointer items-center px-3 text-meta font-medium text-ink"
                    >
                        Close
                    </button>
                </div>

                <nav aria-label="Admin" className="mt-12 flex flex-col gap-3 text-menu font-medium tracking-heading">
                    {links.map((link) => {
                        const active = link.isActive(pathname);
                        const isOrders = link.href === "/admin/orders";
                        return (
                            <Link
                                key={link.href}
                                href={link.href}
                                onClick={onClose}
                                aria-current={active ? "page" : undefined}
                                aria-label={isOrders ? ordersAria(pendingCount) : undefined}
                                className={linkClass(active)}
                            >
                                {isOrders ? ordersLabel(pendingCount) : link.label}
                            </Link>
                        );
                    })}
                </nav>

                <div className="mt-auto flex gap-8 border-t border-hairline pt-2 text-meta font-medium text-muted">
                    <a href="/" target="_blank" rel="noopener" className="flex h-11 items-center">
                        View site <span aria-hidden="true">&nbsp;↗</span>
                        <span className="sr-only">(opens in a new tab)</span>
                    </a>
                    <button type="button" onClick={onSignOut} disabled={signingOut} className="flex h-11 cursor-pointer items-center">
                        {signingOut ? "Signing out…" : "Sign out"}
                    </button>
                </div>
            </Container>
        </div>
    );
}
