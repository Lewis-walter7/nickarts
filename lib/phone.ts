// Kenyan mobile numbers (Safaricom, Airtel, Telkom: 07xx and 01xx).
// Accepts "0712 345 678", "+254 712 345 678", "254712345678"; returns "+254712345678".
export function normalizeKenyanPhone(input: string): string | null {
    const digits = input.replace(/[\s\-().]/g, "");
    const match = digits.match(/^(?:\+?254|0)([17]\d{8})$/);
    return match ? `+254${match[1]}` : null;
}

/** "+254712345678" -> "0712 345 678", for display. */
export function formatKenyanPhone(e164: string): string {
    const local = `0${e164.replace(/^\+254/, "")}`;
    return `${local.slice(0, 4)} ${local.slice(4, 7)} ${local.slice(7)}`;
}
