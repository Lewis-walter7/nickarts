"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Button from "../site/Button";
import Container from "../site/Container";
import { Segmented, SelectField, TextAreaField, TextField } from "./Fields";
import PhotoPicker from "./PhotoPicker";
import { cardMeta } from "@/lib/format";
import type { Work } from "@/lib/works";
import type { WorkStatus } from "@/models/GalleryWork";

// Add / edit work (design/SPEC.md §5; frames "Admin – Add work" and "Admin – Mobile – Add work").
// Category is gone from the form; an existing work keeps whatever category it had.

const STORY_MAX = 500;
const TITLE_MAX = 60;
const MEDIUM_MAX = 80;

const statusOptions: { value: WorkStatus; label: string }[] = [
    { value: "available", label: "Available" },
    { value: "reserved", label: "Reserved" },
    { value: "sold", label: "Sold" },
];

interface FormState {
    title: string;
    year: string;
    medium: string;
    status: WorkStatus;
    widthCm: string;
    heightCm: string;
    price: string; // digits only
    description: string;
    images: string[];
}

type Errors = Partial<Record<"title" | "year" | "description" | "images" | "widthCm" | "heightCm", string>>;

function initialState(work?: Work): FormState {
    return {
        title: work?.title ?? "",
        year: work?.year ?? String(new Date().getFullYear()),
        medium: work?.medium ?? "",
        status: work?.status ?? "available",
        widthCm: work?.widthCm?.toString() ?? "",
        heightCm: work?.heightCm?.toString() ?? "",
        price: work?.price?.toString() ?? "",
        description: work?.description ?? "",
        images: work?.images ?? [],
    };
}

const thousands = new Intl.NumberFormat("en-KE", { maximumFractionDigits: 0 });

function validate(form: FormState): Errors {
    const errors: Errors = {};
    if (form.images.length === 0) errors.images = "Add at least one photo. The first one is the cover.";
    if (!form.title.trim()) errors.title = "Give the piece a title.";
    if (!/^\d{4}$/.test(form.year.trim())) errors.year = "Enter the year as four digits, like 2024.";
    if (!form.description.trim()) errors.description = "Write a line or two about the piece.";
    for (const key of ["widthCm", "heightCm"] as const) {
        const value = form[key].trim();
        if (value && !(Number(value) >= 1)) errors[key] = "Enter a size in cm, or leave it empty.";
    }
    return errors;
}

/** Empty number fields: left out when creating, cleared (null) when editing. */
function toNumber(value: string, editing: boolean) {
    const trimmed = value.trim();
    if (trimmed === "") return editing ? null : undefined;
    return Number(trimmed);
}

export default function WorkForm({ work }: { work?: Work }) {
    const router = useRouter();
    const editing = Boolean(work);
    const [form, setForm] = useState<FormState>(() => initialState(work));
    const [errors, setErrors] = useState<Errors>({});
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [saveError, setSaveError] = useState<string | null>(null);
    const [dirty, setDirty] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [deleting, setDeleting] = useState(false);

    // Warn before leaving with unsaved changes.
    useEffect(() => {
        if (!dirty || saving) return;
        const onBeforeUnload = (event: BeforeUnloadEvent) => event.preventDefault();
        window.addEventListener("beforeunload", onBeforeUnload);
        return () => window.removeEventListener("beforeunload", onBeforeUnload);
    }, [dirty, saving]);

    function set<K extends keyof FormState>(key: K, value: FormState[K]) {
        setForm((current) => ({ ...current, [key]: value }));
        setDirty(true);
        if (key in errors) setErrors((current) => ({ ...current, [key]: undefined }));
    }

    async function save(event?: React.FormEvent) {
        event?.preventDefault();
        if (saving || uploading) return;
        const found = validate(form);
        setErrors(found);
        setSaveError(null);
        const firstError = Object.keys(found)[0];
        if (firstError) {
            document.getElementById(firstError === "images" ? "photos-label" : firstError)?.scrollIntoView({ block: "center", behavior: "smooth" });
            if (firstError !== "images") document.getElementById(firstError)?.focus({ preventScroll: true });
            return;
        }

        setSaving(true);
        const body = {
            title: form.title.trim(),
            year: form.year.trim(),
            medium: form.medium.trim() || (editing ? null : undefined),
            status: form.status,
            widthCm: toNumber(form.widthCm, editing),
            heightCm: toNumber(form.heightCm, editing),
            price: toNumber(form.price, editing),
            description: form.description.trim(),
            images: form.images,
        };
        try {
            const res = await fetch(editing ? `/api/gallery/${work!.id}` : "/api/gallery", {
                method: editing ? "PUT" : "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
            });
            if (!res.ok) throw new Error(String(res.status));
            setDirty(false);
            toast(editing ? `Saved ${body.title}.` : `${body.title} is on the site.`);
            router.push("/admin");
            router.refresh();
        } catch {
            setSaving(false);
            setSaveError("That didn't save. Check your connection and try again.");
        }
    }

    async function remove() {
        if (!work) return;
        setDeleting(true);
        setSaveError(null);
        try {
            const res = await fetch(`/api/gallery/${work.id}`, { method: "DELETE" });
            if (!res.ok) throw new Error(String(res.status));
            setDirty(false);
            toast(`Deleted ${work.title}.`);
            router.push("/admin");
            router.refresh();
        } catch {
            setDeleting(false);
            setConfirmDelete(false);
            setSaveError("That piece wasn't deleted. Try again.");
        }
    }

    const heading = editing ? "Edit work" : "Add work";
    const busy = saving || uploading || deleting;
    const saveLabel = saving ? "Saving…" : uploading ? "Uploading…" : "Save work";

    return (
        <>
            {/* Phone header: Cancel · Add work · Save. Sticks to the top so Save is always in reach. */}
            <div className="sticky top-0 z-10 border-b border-transparent bg-canvas md:hidden">
                <Container className="pt-6 pb-2">
                    <div className="grid h-11 grid-cols-[1fr_auto_1fr] items-center">
                        <Link href="/admin" className="-ml-3 flex h-11 items-center px-3 text-meta font-medium text-muted">
                            Cancel
                        </Link>
                        <h1 className="text-card font-medium text-ink">{heading}</h1>
                        <button
                            type="submit"
                            form="work-form"
                            disabled={busy}
                            className="-mr-3 flex h-11 cursor-pointer items-center justify-self-end px-3 text-card font-medium text-ink disabled:text-muted"
                        >
                            {saving ? "Saving…" : "Save"}
                        </button>
                    </div>
                </Container>
            </div>

            <Container className="mt-6 md:mt-12">
                <div className="hidden flex-col gap-3 md:flex">
                    <Link href="/admin" className="w-fit text-meta font-medium text-muted transition-colors duration-150 hover:text-ink">
                        ← Works
                    </Link>
                    <h1 className="text-title font-medium tracking-heading text-ink">{heading}</h1>
                </div>

                <div className="flex items-start gap-16 md:mt-12">
                    <form id="work-form" onSubmit={save} noValidate className="flex min-w-0 flex-1 flex-col gap-8 md:gap-10">
                        <PhotoPicker
                            images={form.images}
                            onChange={(images) => set("images", images)}
                            onBusyChange={setUploading}
                            error={errors.images}
                        />

                        <div className="grid grid-cols-2 gap-x-3 gap-y-5 md:grid-cols-6 md:gap-x-4 md:gap-y-6">
                            <TextField
                                id="title"
                                label="Title"
                                value={form.title}
                                maxLength={TITLE_MAX}
                                autoComplete="off"
                                onChange={(event) => set("title", event.target.value)}
                                error={errors.title}
                                frameClassName="col-span-2 md:col-span-4"
                            />
                            <TextField
                                id="year"
                                label="Year"
                                value={form.year}
                                inputMode="numeric"
                                maxLength={4}
                                autoComplete="off"
                                onChange={(event) => set("year", event.target.value.replace(/\D/g, ""))}
                                error={errors.year}
                                frameClassName="col-span-1 md:col-span-2"
                            />
                            <TextField
                                id="medium"
                                label="Medium"
                                value={form.medium}
                                maxLength={MEDIUM_MAX}
                                placeholder="Acrylic on canvas"
                                onChange={(event) => set("medium", event.target.value)}
                                frameClassName="order-1 col-span-2 md:order-none md:col-span-3"
                            />
                            <SelectField
                                id="status"
                                label="Status"
                                value={form.status}
                                onChange={(event) => set("status", event.target.value as WorkStatus)}
                                frameClassName="hidden md:flex md:col-span-3"
                            >
                                {statusOptions.map((option) => (
                                    <option key={option.value} value={option.value}>
                                        {option.label}
                                    </option>
                                ))}
                            </SelectField>
                            <TextField
                                id="widthCm"
                                label="Width (cm)"
                                value={form.widthCm}
                                inputMode="decimal"
                                onChange={(event) => set("widthCm", event.target.value.replace(/[^\d.]/g, ""))}
                                error={errors.widthCm}
                                frameClassName="order-2 col-span-1 md:order-none md:col-span-2"
                            />
                            <TextField
                                id="heightCm"
                                label="Height (cm)"
                                value={form.heightCm}
                                inputMode="decimal"
                                onChange={(event) => set("heightCm", event.target.value.replace(/[^\d.]/g, ""))}
                                error={errors.heightCm}
                                frameClassName="order-2 col-span-1 md:order-none md:col-span-2"
                            />
                            <TextField
                                id="price"
                                label="Price (KSh)"
                                value={form.price ? thousands.format(Number(form.price)) : ""}
                                inputMode="numeric"
                                onChange={(event) => set("price", event.target.value.replace(/\D/g, "").slice(0, 9))}
                                placeholder="Not for sale"
                                frameClassName="col-span-1 md:col-span-2"
                            />
                            <Segmented
                                id="status-toggle"
                                label="Status"
                                value={form.status}
                                options={statusOptions}
                                onChange={(status) => set("status", status)}
                                className="order-3 col-span-2 md:hidden"
                            />
                            <TextAreaField
                                id="description"
                                label="Story"
                                value={form.description}
                                maxLength={STORY_MAX}
                                rows={5}
                                onChange={(event) => set("description", event.target.value)}
                                error={errors.description}
                                hint="Shown under the title on the artwork page. Write it the way you'd tell it."
                                aside={
                                    <span className="text-meta text-muted tabular-nums">
                                        {form.description.length} / {STORY_MAX}
                                    </span>
                                }
                                frameClassName="order-4 col-span-2 md:order-none md:col-span-6"
                            />
                        </div>

                        <div className="flex flex-col gap-4 md:border-t md:border-hairline md:pt-6">
                            {saveError && (
                                <p role="alert" className="text-meta text-danger md:text-right">
                                    {saveError}
                                </p>
                            )}
                            <div className="flex flex-col-reverse items-stretch gap-6 md:flex-row md:items-center md:justify-between">
                                <div className="flex justify-center md:justify-start">
                                    {editing &&
                                        (confirmDelete ? (
                                            <span className="flex items-center gap-4 text-meta">
                                                <span className="text-muted">Delete for good?</span>
                                                <button type="button" onClick={remove} disabled={deleting} className="flex h-11 cursor-pointer items-center font-medium text-ink md:h-auto">
                                                    {deleting ? "Deleting…" : "Delete"}
                                                </button>
                                                <button type="button" onClick={() => setConfirmDelete(false)} className="flex h-11 cursor-pointer items-center font-medium text-muted hover:text-ink md:h-auto">
                                                    Keep it
                                                </button>
                                            </span>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={() => setConfirmDelete(true)}
                                                className="flex h-11 cursor-pointer items-center text-meta font-medium text-muted transition-colors duration-150 hover:text-ink md:h-auto"
                                            >
                                                Delete work
                                            </button>
                                        ))}
                                </div>
                                <div className="flex gap-3">
                                    <div className="hidden md:block">
                                        <Button href="/admin">Cancel</Button>
                                    </div>
                                    <Button type="submit" variant="solid" disabled={busy} className="h-[52px] flex-1 text-card md:h-auto md:flex-none md:text-meta">
                                        {saveLabel}
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </form>

                    <Preview form={form} />
                </div>
            </Container>
        </>
    );
}

// "On the site": the card exactly as it will appear on Works (desktop only).
function Preview({ form }: { form: FormState }) {
    const meta = cardMeta({
        price: form.price ? Number(form.price) : null,
        widthCm: Number(form.widthCm) || null,
        heightCm: Number(form.heightCm) || null,
    });
    const cover = form.images[0];

    return (
        <aside aria-label="Preview on the site" className="sticky top-8 hidden w-78 shrink-0 flex-col gap-3 lg:flex">
            <p className="text-meta font-medium text-muted">On the site</p>
            <div className="relative h-93 overflow-hidden border border-hairline bg-surface">
                {cover ? (
                    <Image src={cover} alt="" fill sizes="312px" className="object-cover" />
                ) : (
                    <span className="absolute inset-0 flex items-center justify-center px-8 text-center text-meta text-muted">
                        Your cover photo shows here
                    </span>
                )}
            </div>
            <div className="flex flex-col gap-1 pt-1">
                <p className={`text-card ${form.title ? "text-ink" : "text-muted"}`}>{form.title || "Title"}</p>
                {meta && <p className="text-meta text-muted tabular-nums">{meta}</p>}
            </div>
            {/* Mirrors ArtworkAction: a quiet label once the piece is reserved or sold. */}
            {form.status === "available" ? (
                <span className="flex justify-center rounded-ui border border-hairline px-6 py-2.5 text-meta font-medium text-ink">I want this</span>
            ) : (
                <span className="py-2.5 text-meta text-muted">{form.status === "sold" ? "Sold" : "Reserved"}</span>
            )}
        </aside>
    );
}
