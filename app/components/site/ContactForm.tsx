"use client";

import { useState } from "react";
import { toast } from "sonner";
import Button from "./Button";
import Field from "./Field";

const FALLBACK_ERROR = "That didn't send. Please try again, or message me on WhatsApp.";

export default function ContactForm() {
    const [sending, setSending] = useState(false);

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const form = event.currentTarget;
        setSending(true);

        try {
            const res = await fetch("/api/contact", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(Object.fromEntries(new FormData(form))),
            });
            const data = await res.json().catch(() => ({}));
            if (res.ok) {
                form.reset();
                toast("Thanks, your message is on its way. I'll reply by email.");
            } else {
                toast.error(data.error ?? FALLBACK_ERROR);
            }
        } catch {
            toast.error(FALLBACK_ERROR);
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

            <div className="mt-2">
                <Button type="submit" variant="solid" large fullWidth disabled={sending} className="md:w-auto md:py-2.5">
                    {sending ? "Sending…" : "Send message"}
                </Button>
            </div>
        </form>
    );
}
