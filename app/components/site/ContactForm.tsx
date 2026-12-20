"use client";

import { useState } from "react";
import Button from "./Button";
import Field from "./Field";

type Status = { kind: "sent" } | { kind: "error"; message: string } | null;

const FALLBACK_ERROR = "That didn't send. Please try again, or message me on WhatsApp.";

export default function ContactForm() {
    const [sending, setSending] = useState(false);
    const [status, setStatus] = useState<Status>(null);

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const form = event.currentTarget;
        setSending(true);
        setStatus(null);

        try {
            const res = await fetch("/api/contact", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(Object.fromEntries(new FormData(form))),
            });
            const data = await res.json().catch(() => ({}));
            if (res.ok) {
                form.reset();
                setStatus({ kind: "sent" });
            } else {
                setStatus({ kind: "error", message: data.error ?? FALLBACK_ERROR });
            }
        } catch {
            setStatus({ kind: "error", message: FALLBACK_ERROR });
        } finally {
            setSending(false);
        }
    }

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-3" noValidate={false}>
            <Field label="Name" name="name" autoComplete="name" required maxLength={100} />
            <Field label="Email" name="email" type="email" autoComplete="email" required maxLength={200} />
            <Field label="Message" name="message" multiline required maxLength={5000} rows={6} />

            {/* Honeypot for bots: hidden from people and screen readers. */}
            <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                <label>
                    Company
                    <input type="text" name="company" tabIndex={-1} autoComplete="off" />
                </label>
            </div>

            <div className="mt-2 flex flex-col gap-4 md:flex-row md:items-center">
                <Button type="submit" variant="solid" large fullWidth disabled={sending} className="shrink-0 whitespace-nowrap md:w-auto md:py-2.5">
                    {sending ? "Sending…" : "Send message"}
                </Button>
                <p role="status" aria-live="polite" className="text-note text-muted">
                    {status?.kind === "sent" && "Thanks, your message is on its way. I'll reply by email."}
                    {status?.kind === "error" && <span className="text-ink">{status.message}</span>}
                </p>
            </div>
        </form>
    );
}
