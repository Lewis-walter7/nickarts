"use client";

import { useCallback, useSyncExternalStore } from "react";

// The bag lives on the visitor's device (localStorage) and holds work ids only,
// never prices: checkout always loads current prices and availability from the server.
// A tiny external store keeps every component (header count, buttons, checkout) in
// sync, including across tabs via the storage event.
const KEY = "nickwayne:bag";
const MAX_ITEMS = 20;
const ID_PATTERN = /^[a-f0-9]{24}$/i;
const EMPTY: string[] = [];

let cache: string[] | null = null;
const listeners = new Set<() => void>();

function read(): string[] {
    if (cache) return cache;
    try {
        const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
        cache = Array.isArray(parsed)
            ? [...new Set(parsed.filter((id): id is string => typeof id === "string" && ID_PATTERN.test(id)))].slice(0, MAX_ITEMS)
            : [];
    } catch {
        cache = [];
    }
    return cache;
}

function write(ids: string[]) {
    cache = ids;
    try {
        localStorage.setItem(KEY, JSON.stringify(ids));
    } catch {
        // Private mode or storage full: the bag still works for this page view.
    }
    listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
    listeners.add(listener);
    const onStorage = (event: StorageEvent) => {
        if (event.key === KEY) {
            cache = null;
            listener();
        }
    };
    window.addEventListener("storage", onStorage);
    return () => {
        listeners.delete(listener);
        window.removeEventListener("storage", onStorage);
    };
}

export function addToBag(id: string) {
    const ids = read();
    if (!ID_PATTERN.test(id) || ids.includes(id) || ids.length >= MAX_ITEMS) return;
    write([...ids, id]);
}

export function removeFromBag(...remove: string[]) {
    const ids = read();
    const next = ids.filter((id) => !remove.includes(id));
    if (next.length !== ids.length) write(next);
}

/** Bag contents. Empty during server rendering and the first client render. */
export function useBag() {
    const ids = useSyncExternalStore(subscribe, read, () => EMPTY);
    const has = useCallback((id: string) => ids.includes(id), [ids]);
    return { ids, count: ids.length, has, add: addToBag, remove: removeFromBag };
}

// ---------- Bag drawer ----------
// Whether the slide-over bag is open. Any component can open it (header, "In your bag");
// BagDrawer in the site layout renders it.
let drawerOpen = false;
const drawerListeners = new Set<() => void>();

function setDrawer(open: boolean) {
    if (drawerOpen === open) return;
    drawerOpen = open;
    drawerListeners.forEach((listener) => listener());
}

export const openBagDrawer = () => setDrawer(true);
export const closeBagDrawer = () => setDrawer(false);

export function useBagDrawer() {
    return useSyncExternalStore(
        (listener) => {
            drawerListeners.add(listener);
            return () => drawerListeners.delete(listener);
        },
        () => drawerOpen,
        () => false
    );
}

// The drawer is for tablets and up (Tailwind's md). On a phone the bag link
// goes straight to the checkout page, which already lists the bag.
export const DRAWER_QUERY = "(min-width: 48rem)";

/**
 * Click handler for links to /checkout that should open the drawer instead.
 * Phones and modified clicks (new tab, etc.) keep the normal link behaviour.
 */
export function openDrawerInstead(event: React.MouseEvent<HTMLAnchorElement>) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (!window.matchMedia(DRAWER_QUERY).matches) return;
    event.preventDefault();
    openBagDrawer();
}
