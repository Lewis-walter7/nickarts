import Image from "next/image";

// Artwork thumbnail with the hairline frame. Pieces without a photo get an empty surface.
export default function Thumb({
    src,
    width,
    height,
    className,
}: {
    src: string | null | undefined;
    width: number;
    height: number;
    className?: string;
}) {
    return (
        <div
            className={`relative shrink-0 overflow-hidden border border-hairline bg-surface ${className ?? ""}`}
            style={{ width, height }}
        >
            {src && <Image src={src} alt="" fill sizes={`${width * 2}px`} quality={60} className="object-cover" />}
        </div>
    );
}
