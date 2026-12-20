"use client";

import { useState } from "react";
import Image from "next/image";

// Artwork page image (design/SPEC.md §3, Artwork): the painting is shown whole
// (object-contain) inside a hairline frame, 584 × 664 on desktop and 420px tall
// on phones. Extra photos (e.g. the piece on a wall) appear as thumbnails below.
export default function ArtworkImages({ images, title }: { images: string[]; title: string }) {
    const [index, setIndex] = useState(0);

    return (
        <div className="flex flex-col gap-3">
            <div className="relative h-[420px] border border-hairline md:aspect-[584/664] md:h-auto">
                <div className="absolute inset-3 md:inset-4">
                    <Image
                        src={images[index]}
                        alt={index === 0 ? title : `${title}, view ${index + 1}`}
                        fill
                        priority
                        sizes="(min-width: 1280px) 552px, (min-width: 768px) 48vw, 100vw"
                        className="object-contain"
                    />
                </div>
            </div>

            {images.length > 1 && (
                <div role="group" aria-label="Views" className="flex gap-3 overflow-x-auto">
                    {images.map((src, i) => (
                        <button
                            key={src + i}
                            type="button"
                            onClick={() => setIndex(i)}
                            aria-label={`View ${i + 1}`}
                            aria-pressed={i === index}
                            className={`relative h-20 w-16 shrink-0 cursor-pointer overflow-hidden border transition-colors duration-150 ${
                                i === index ? "border-ink" : "border-hairline hover:border-muted"
                            }`}
                        >
                            <Image src={src} alt="" fill sizes="64px" quality={60} className="object-cover" />
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
