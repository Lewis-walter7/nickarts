"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Button from "../../components/site/Button";
import { TextField } from "../../components/admin/Fields";

export default function LoginForm() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    async function handleSubmit(event: React.FormEvent) {
        event.preventDefault();
        setError(null);
        setSubmitting(true);
        try {
            const res = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: email.trim(), password }),
            });
            const data = await res.json().catch(() => ({}));
            if (res.ok && data.success) {
                router.push("/admin");
                router.refresh();
                return;
            }
            // One message for a wrong email or password, so the form doesn't say which.
            setError(
                res.status === 429
                    ? data.error ?? "Too many attempts. Wait a minute and try again."
                    : res.status === 401
                      ? "That email and password don't match."
                      : "Something went wrong on our side. Try again in a minute."
            );
        } catch {
            setError("Couldn't reach the site. Check your connection and try again.");
        }
        setSubmitting(false);
    }

    return (
        <form onSubmit={handleSubmit} className="flex w-full max-w-story flex-col gap-5">
            <p className="text-meta font-medium text-muted">Studio admin</p>
            <h1 className="text-title font-medium tracking-heading text-ink lg:whitespace-nowrap">Sign in to manage your works</h1>
            <div className="flex flex-col gap-3 pt-2">
                <TextField
                    id="email"
                    label="Email"
                    type="email"
                    autoComplete="username"
                    placeholder="Email address"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    aria-invalid={error ? true : undefined}
                />
                <TextField
                    id="password"
                    label="Password"
                    type="password"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    aria-invalid={error ? true : undefined}
                />
            </div>
            {error && (
                <p role="alert" className="text-meta text-danger">
                    {error}
                </p>
            )}
            <div className="flex items-center gap-6 pt-2">
                <Button type="submit" variant="solid" disabled={submitting} className="px-8 py-3">
                    {submitting ? "Signing in…" : "Sign in"}
                </Button>
                <Link href="/" className="flex h-11 items-center text-meta font-medium text-muted transition-colors duration-150 hover:text-ink">
                    ← Back to site
                </Link>
            </div>
        </form>
    );
}
