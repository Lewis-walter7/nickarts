import Image from "next/image";
import LoginForm from "./LoginForm";
import { site } from "@/lib/site";
import { getWorks } from "@/lib/works";

export const metadata = { title: "Sign in" };
export const dynamic = "force-dynamic";

// Admin login (design/SPEC.md §5, Login; frame "Admin – Login"): the form on the left
// half, vertically centred, and one of Nick's paintings filling the right half.
export default async function LoginPage() {
    // The painting is decoration: if the database is slow or down, sign-in still loads.
    const painting = await Promise.race([
        getWorks().then((works) => works.find((work) => work.status === "available") ?? works[0] ?? null),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 2500)),
    ]).catch(() => null);

    return (
        <div className="mx-auto flex min-h-svh max-w-page gap-16 px-6 pt-6 pb-10 md:px-16 md:pt-10 md:pb-14">
            <div className="flex w-full flex-col justify-between gap-16 lg:w-[584px] lg:shrink-0">
                <p className="font-signature text-signature text-ink">{site.signature}</p>
                <LoginForm />
                <p className="text-meta text-muted">Only Nick can sign in here.</p>
            </div>
            <div className="relative hidden min-h-[640px] flex-1 overflow-hidden border border-hairline bg-surface lg:block">
                {painting?.images[0] && (
                    <Image src={painting.images[0]} alt={painting.title} fill priority sizes="504px" className="object-cover" />
                )}
            </div>
        </div>
    );
}
