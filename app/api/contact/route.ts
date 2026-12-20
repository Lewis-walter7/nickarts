import { NextResponse } from "next/server";
import { resend } from "@/lib/resend";
import { clientIp, rateLimit } from "@/lib/rateLimit";
import { site } from "@/lib/site";

const LIMITS = { name: 100, email: 200, message: 5000 };
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function field(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed && trimmed.length <= max ? trimmed : null;
}

// Contact form → email to Nick. The email is plain text, so nothing a visitor types
// is ever rendered as HTML. CONTACT_EMAIL is Nick's inbox; CONTACT_FROM_EMAIL must be
// an address on a domain verified in Resend (onboarding@resend.dev only reaches the
// Resend account owner).
export async function POST(req: Request) {
  if (!rateLimit(`contact:${clientIp(req)}`, 5, 10 * 60 * 1000)) {
    return NextResponse.json(
      { error: "Too many messages in a short time. Please try again later, or message me on WhatsApp." },
      { status: 429 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Honeypot: a hidden field people never fill in. Pretend it worked.
  if (typeof body.company === "string" && body.company.trim() !== "") {
    return NextResponse.json({ success: true });
  }

  const name = field(body.name, LIMITS.name)?.replace(/[\r\n]+/g, " ");
  const email = field(body.email, LIMITS.email);
  const message = field(body.message, LIMITS.message);

  if (!name || !email || !message) {
    return NextResponse.json({ error: "Please fill in your name, email and message." }, { status: 400 });
  }
  if (!EMAIL_PATTERN.test(email)) {
    return NextResponse.json({ error: "That email address doesn't look right." }, { status: 400 });
  }

  const to = process.env.CONTACT_EMAIL;
  if (!to) {
    console.error("Contact API: CONTACT_EMAIL is not set");
    return NextResponse.json(
      { error: "The contact form isn't set up yet. Please message me on WhatsApp." },
      { status: 503 }
    );
  }

  try {
    const { error } = await resend.emails.send({
      from: process.env.CONTACT_FROM_EMAIL ?? `${site.name} <onboarding@resend.dev>`,
      to: [to],
      replyTo: email,
      subject: `Website message from ${name}`,
      text: `Name: ${name}\nEmail: ${email}\n\n${message}\n`,
    });

    if (error) {
      console.error("Resend error:", error);
      return NextResponse.json({ error: "That didn't send. Please try again, or message me on WhatsApp." }, { status: 502 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Contact API error:", error);
    return NextResponse.json({ error: "That didn't send. Please try again, or message me on WhatsApp." }, { status: 500 });
  }
}
