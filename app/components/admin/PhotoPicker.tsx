"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useUploadThing } from "@/lib/uploadthing";

// Photos for a work (design/SPEC.md §5, Add / edit work).
// Desktop: thumbnails in a row, the first one is the cover, then a dashed drop zone.
// Phone: the upload area comes first with "Take photo" and "Choose from library".
// Tap a photo to select it, then make it the cover or remove it. On desktop the
// photos can also be dragged into a new order.

export const MAX_PHOTOS = 10;
const MAX_BYTES = 4 * 1024 * 1024;

interface PhotoPickerProps {
    images: string[];
    onChange: (images: string[]) => void;
    onBusyChange?: (busy: boolean) => void;
    error?: string;
}

export default function PhotoPicker({ images, onChange, onBusyChange, error }: PhotoPickerProps) {
    const [selected, setSelected] = useState<number | null>(null);
    const [dragIndex, setDragIndex] = useState<number | null>(null);
    const [dropActive, setDropActive] = useState(false);
    const [progress, setProgress] = useState<number | null>(null);
    const [message, setMessage] = useState<string | null>(null);
    const libraryInput = useRef<HTMLInputElement>(null);
    const cameraInput = useRef<HTMLInputElement>(null);
    // Latest images, so an upload that finishes after other edits appends to the current list.
    const imagesRef = useRef(images);
    useEffect(() => {
        imagesRef.current = images;
    }, [images]);

    const { startUpload, isUploading } = useUploadThing("imageUploader", {
        onUploadProgress: setProgress,
    });

    const room = MAX_PHOTOS - images.length;

    async function upload(fileList: FileList | File[] | null) {
        const files = Array.from(fileList ?? []).filter((file) => file.type.startsWith("image/"));
        if (files.length === 0) return;
        setMessage(null);

        const tooBig = files.filter((file) => file.size > MAX_BYTES);
        let accepted = files.filter((file) => file.size <= MAX_BYTES);
        const notes: string[] = [];
        if (tooBig.length > 0) {
            notes.push(`${tooBig.length === 1 ? "One photo is" : `${tooBig.length} photos are`} over 4 MB and wasn't added.`);
        }
        if (accepted.length > room) {
            notes.push(`Only ${MAX_PHOTOS} photos fit, so the last ${accepted.length - room} were left out.`);
            accepted = accepted.slice(0, Math.max(room, 0));
        }
        if (notes.length > 0) setMessage(notes.join(" "));
        if (accepted.length === 0) return;

        onBusyChange?.(true);
        setProgress(0);
        try {
            const result = await startUpload(accepted);
            if (!result) throw new Error("No result");
            const urls = result.map((file) => file.ufsUrl);
            onChange([...imagesRef.current, ...urls].slice(0, MAX_PHOTOS));
        } catch {
            setMessage("Those photos didn't upload. Check your connection and try again.");
        } finally {
            setProgress(null);
            onBusyChange?.(false);
        }
    }

    function move(from: number, to: number) {
        if (from === to) return;
        const next = [...images];
        const [item] = next.splice(from, 1);
        next.splice(to, 0, item);
        onChange(next);
        setSelected(to);
    }

    function remove(index: number) {
        onChange(images.filter((_, i) => i !== index));
        setSelected(null);
    }

    const uploadingLabel =
        progress !== null && progress > 0 && progress < 100 ? `Uploading… ${Math.round(progress)}%` : "Uploading…";

    const hiddenInputs = (
        <>
            <input
                ref={libraryInput}
                type="file"
                accept="image/*"
                multiple
                className="sr-only"
                tabIndex={-1}
                aria-hidden="true"
                onChange={(event) => {
                    upload(event.target.files);
                    event.target.value = "";
                }}
            />
            <input
                ref={cameraInput}
                type="file"
                accept="image/*"
                capture="environment"
                className="sr-only"
                tabIndex={-1}
                aria-hidden="true"
                onChange={(event) => {
                    upload(event.target.files);
                    event.target.value = "";
                }}
            />
        </>
    );

    const dropHandlers = {
        onDragOver: (event: React.DragEvent) => {
            if (dragIndex !== null || !event.dataTransfer.types.includes("Files")) return;
            event.preventDefault();
            setDropActive(true);
        },
        onDragLeave: () => setDropActive(false),
        onDrop: (event: React.DragEvent) => {
            if (dragIndex !== null || event.dataTransfer.files.length === 0) return;
            event.preventDefault();
            setDropActive(false);
            upload(event.dataTransfer.files);
        },
    };

    const zoneBase =
        "flex flex-col items-center justify-center rounded-ui border border-dashed bg-surface text-center transition-colors duration-150";
    const zoneBorder = dropActive ? "border-ink" : error ? "border-danger" : "border-dropzone";

    return (
        <section aria-labelledby="photos-label" className="flex flex-col gap-3">
            {hiddenInputs}

            <div className="flex items-baseline justify-between gap-4">
                <h2 id="photos-label" className="text-meta font-medium text-ink">
                    Photos
                </h2>
                <p className="text-meta text-muted" aria-live="polite">
                    {isUploading
                        ? uploadingLabel
                        : images.length > 0
                          ? `${images.length} of ${MAX_PHOTOS}${images.length > 1 ? " · drag to reorder" : ""}`
                          : `Up to ${MAX_PHOTOS}`}
                </p>
            </div>

            {/* Phone: upload area first, with the camera one tap away. */}
            <div className={`${zoneBase} ${zoneBorder} h-44 gap-4 px-4 md:hidden`}>
                <p className="text-card text-ink">{isUploading ? uploadingLabel : "Add photos of the piece"}</p>
                <div className="flex gap-3">
                    <button
                        type="button"
                        disabled={isUploading || room <= 0}
                        onClick={() => cameraInput.current?.click()}
                        className="flex h-11 cursor-pointer items-center rounded-ui bg-ink px-5 text-meta font-medium text-canvas disabled:opacity-50"
                    >
                        Take photo
                    </button>
                    <button
                        type="button"
                        disabled={isUploading || room <= 0}
                        onClick={() => libraryInput.current?.click()}
                        className="flex h-11 cursor-pointer items-center rounded-ui border border-hairline bg-canvas px-5 text-meta font-medium text-ink disabled:opacity-50"
                    >
                        Choose from library
                    </button>
                </div>
                <p className="text-meta text-muted">Up to {MAX_PHOTOS} · first photo is the cover</p>
            </div>

            <div className="flex flex-wrap gap-2 md:flex-nowrap md:gap-3" {...dropHandlers}>
                {images.length > 0 && (
                    <ul className="contents" aria-label="Photos, first is the cover">
                        {images.map((src, index) => {
                            const isSelected = selected === index;
                            return (
                                <li
                                    key={src}
                                    draggable
                                    onDragStart={(event) => {
                                        setDragIndex(index);
                                        event.dataTransfer.effectAllowed = "move";
                                    }}
                                    onDragOver={(event) => {
                                        if (dragIndex === null) return;
                                        event.preventDefault();
                                        if (dragIndex !== index) {
                                            move(dragIndex, index);
                                            setDragIndex(index);
                                        }
                                    }}
                                    onDragEnd={() => setDragIndex(null)}
                                    className={`relative h-[90px] w-18 shrink-0 md:h-40 md:w-32 ${dragIndex === index ? "opacity-40" : ""}`}
                                >
                                    <button
                                        type="button"
                                        onClick={() => setSelected(isSelected ? null : index)}
                                        aria-pressed={isSelected}
                                        aria-label={`Photo ${index + 1}${index === 0 ? ", cover" : ""}`}
                                        className={`relative block size-full cursor-pointer overflow-hidden border bg-surface ${
                                            index === 0 ? "border-ink" : "border-hairline"
                                        } ${isSelected ? "outline-2 outline-offset-2 outline-ink" : ""} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink`}
                                    >
                                        <Image src={src} alt="" fill sizes="256px" quality={60} className="object-cover" draggable={false} />
                                        {index === 0 && (
                                            <span className="absolute bottom-1 left-1 rounded-ui bg-ink px-1.5 py-0.5 text-[12px] leading-4 font-medium text-canvas md:bottom-2 md:left-2 md:px-2 md:py-1">
                                                Cover
                                            </span>
                                        )}
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                )}

                {/* Desktop drop zone, after the photos. */}
                {room > 0 && (
                    <div className={`${zoneBase} ${zoneBorder} hidden h-40 min-w-56 flex-1 gap-2 px-6 md:flex`}>
                        {isUploading ? (
                            <p className="text-card text-ink">{uploadingLabel}</p>
                        ) : (
                            <p className="text-card text-ink">
                                Drop photos or{" "}
                                <button
                                    type="button"
                                    onClick={() => libraryInput.current?.click()}
                                    className="cursor-pointer underline decoration-1 underline-offset-2 hover:text-muted"
                                >
                                    choose files
                                </button>
                            </p>
                        )}
                        <p className="text-meta text-muted">JPG or PNG · up to {MAX_PHOTOS} · 4 MB each</p>
                    </div>
                )}
            </div>

            {selected !== null && images[selected] && (
                <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-meta font-medium">
                    <span className="text-muted">
                        Photo {selected + 1}
                        {selected === 0 ? " · cover" : ""}
                    </span>
                    {selected > 0 && (
                        <button type="button" onClick={() => move(selected, 0)} className="flex h-11 cursor-pointer items-center text-ink hover:text-muted md:h-auto">
                            Make cover
                        </button>
                    )}
                    {selected > 0 && (
                        <button type="button" onClick={() => move(selected, selected - 1)} className="hidden cursor-pointer text-ink hover:text-muted md:inline">
                            Move left
                        </button>
                    )}
                    {selected < images.length - 1 && (
                        <button type="button" onClick={() => move(selected, selected + 1)} className="hidden cursor-pointer text-ink hover:text-muted md:inline">
                            Move right
                        </button>
                    )}
                    <button type="button" onClick={() => remove(selected)} className="flex h-11 cursor-pointer items-center text-ink hover:text-muted md:h-auto">
                        Remove
                    </button>
                </div>
            )}

            {(error || message) && (
                <p className="text-meta text-danger" role="alert">
                    {error ?? message}
                </p>
            )}
        </section>
    );
}
