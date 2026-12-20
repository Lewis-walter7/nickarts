"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";

export function useSignOut() {
    const router = useRouter();
    const [signingOut, setSigningOut] = useState(false);

    const signOut = useCallback(async () => {
        setSigningOut(true);
        try {
            await fetch("/api/auth/logout", { method: "POST" });
        } finally {
            router.push("/admin/login");
            router.refresh();
        }
    }, [router]);

    return { signOut, signingOut };
}
