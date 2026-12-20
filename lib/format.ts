// Formatting for prices and artwork details, matching design/SPEC.md.

const kshNumber = new Intl.NumberFormat("en-KE", { maximumFractionDigits: 0 });

/** 5000 -> "KSh 5,000" */
export function formatKsh(amount: number): string {
    return `KSh ${kshNumber.format(amount)}`;
}

export interface ArtworkDetails {
    price?: number | null;
    medium?: string | null;
    widthCm?: number | null;
    heightCm?: number | null;
}

/** Width × height, the order the admin form uses: "60 × 80 cm". Empty if unknown. */
export function formatSize({ widthCm, heightCm }: ArtworkDetails): string {
    if (!widthCm || !heightCm) return "";
    return `${widthCm} × ${heightCm} cm`;
}

/** Card meta line: "KSh 5,000 · 60 × 80 cm". Skips whatever is missing. */
export function cardMeta(work: ArtworkDetails): string {
    return [work.price ? formatKsh(work.price) : "", formatSize(work)]
        .filter(Boolean)
        .join(" · ");
}

/** Detail-page line: "Acrylic on canvas · 60 × 80 cm · Original". */
export function specLine(work: ArtworkDetails): string {
    return [work.medium ?? "", formatSize(work), "Original"].filter(Boolean).join(" · ");
}
