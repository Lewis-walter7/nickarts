"use client";

import { useEffect } from "react";
import { removeFromBag } from "./bag";

// Removes the pieces of a placed order from the bag (also covers reloads and other tabs).
export default function ClearBag({ ids }: { ids: string[] }) {
    const key = ids.join(",");
    useEffect(() => {
        if (key) removeFromBag(...key.split(","));
    }, [key]);
    return null;
}
