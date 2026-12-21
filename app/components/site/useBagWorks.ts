"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useBag } from "./bag";
import { loadBagWorks, type BagWork } from "../../(site)/checkout/actions";

// Current details (price, availability) for the works in the bag, loaded from the
// server. Shared by the checkout page and the bag drawer. Removing a piece needs no
// reload; newly added ids are fetched.
export function useBagWorks({ enabled = true }: { enabled?: boolean } = {}) {
    const { ids } = useBag();
    const [works, setWorks] = useState<Record<string, BagWork>>({});
    const [error, setError] = useState(false);
    const [attempt, setAttempt] = useState(0);

    const missingKey = ids.filter((id) => !works[id]).join(",");
    useEffect(() => {
        if (!enabled || !missingKey) return;
        let cancelled = false;
        loadBagWorks(missingKey.split(","))
            .then((loaded) => {
                if (cancelled) return;
                setError(false);
                setWorks((prev) => ({ ...prev, ...Object.fromEntries(loaded.map((w) => [w.id, w])) }));
            })
            .catch(() => !cancelled && setError(true));
        return () => {
            cancelled = true;
        };
    }, [enabled, missingKey, attempt]);

    const items = useMemo(() => ids.map((id) => works[id]).filter((w): w is BagWork => Boolean(w)), [ids, works]);
    const buyable = useMemo(() => items.filter((w) => w.buyable), [items]);
    const total = buyable.reduce((sum, w) => sum + (w.price ?? 0), 0);

    const retry = useCallback(() => {
        setError(false);
        setAttempt((n) => n + 1);
    }, []);

    /** Flag pieces the server says are gone (e.g. after a 409 from /api/orders). */
    const markUnavailable = useCallback((gone: string[]) => {
        setWorks((prev) => {
            const next = { ...prev };
            for (const id of gone) if (next[id]) next[id] = { ...next[id], buyable: false };
            return next;
        });
    }, []);

    return { items, buyable, total, loading: Boolean(missingKey) && !error, error, retry, markUnavailable };
}
