import Link from "next/link";
import Button from "../../components/site/Button";
import Container from "../../components/site/Container";
import PageHeading from "../../components/admin/PageHeading";
import { WorkStatusMark } from "../../components/admin/StatusMark";
import Thumb from "../../components/admin/Thumb";
import WorkRowActions from "../../components/admin/WorkRowActions";
import { getAdminWorks, getPendingOrders } from "@/lib/admin";
import { plural, workMeta } from "@/lib/adminFormat";
import { cardMeta, formatKsh } from "@/lib/format";

export const metadata = { title: "Works" };

// Admin Works (design/SPEC.md §5, Works; frames "Admin – Works" and "Admin – Mobile – Works").
// From 1024px: a table with fixed-width columns. Below: tall rows that open the piece.
export default async function AdminWorksPage() {
    const [works, pending] = await Promise.all([getAdminWorks(), getPendingOrders()]);

    const count = (status: string) => works.filter((work) => work.status === status).length;
    const available = count("available");
    const summaryParts = [
        plural(works.length, "piece"),
        `${available} available`,
        count("reserved") > 0 && `${count("reserved")} reserved`,
        count("sold") > 0 && `${count("sold")} sold`,
    ].filter(Boolean);

    return (
        <Container className="mt-8 flex flex-col gap-8 md:mt-12 md:gap-12">
            {pending.length > 0 && <NewOrdersBanner orders={pending} />}

            <div className="flex flex-col gap-6">
                <PageHeading
                    title="Works"
                    summary={
                        works.length === 0 ? undefined : (
                            <>
                                <span className="md:hidden">
                                    {plural(works.length, "piece")} · {available} available
                                </span>
                                <span className="hidden md:inline">{summaryParts.join(" · ")}</span>
                            </>
                        )
                    }
                    action={
                        <div className="hidden md:block">
                            <Button href="/admin/works/new" variant="solid">
                                Add work
                            </Button>
                        </div>
                    }
                />
                <div className="md:hidden">
                    <Button href="/admin/works/new" variant="solid" fullWidth className="h-12 text-card">
                        Add work
                    </Button>
                </div>
            </div>

            {works.length === 0 ? (
                <p className="max-w-story border-t border-hairline pt-6 text-story text-muted">
                    No works yet. Add your first painting and it appears on the site as soon as you save it.
                </p>
            ) : (
                <>
                    <WorksTable works={works} />
                    <WorksList works={works} />
                </>
            )}
        </Container>
    );
}

type Works = Awaited<ReturnType<typeof getAdminWorks>>;

function WorksTable({ works }: { works: Works }) {
    return (
        <table className="hidden w-full table-fixed border-collapse text-left lg:table">
            <caption className="sr-only">Your works</caption>
            <colgroup>
                <col />
                <col className="w-[164px]" />
                <col className="w-[164px]" />
                <col className="w-[204px]" />
            </colgroup>
            <thead>
                <tr className="border-b border-hairline text-meta text-muted">
                    <th scope="col" className="pb-3 font-normal">Work</th>
                    <th scope="col" className="pb-3 pl-6 font-normal">Price</th>
                    <th scope="col" className="pb-3 pl-6 font-normal">Status</th>
                    <th scope="col" className="pb-3 pl-6 text-right font-normal">Actions</th>
                </tr>
            </thead>
            <tbody>
                {works.map((work) => {
                    const sold = work.status === "sold";
                    const meta = workMeta(work);
                    return (
                        <tr key={work.id} className="border-b border-hairline">
                            <td className="py-4">
                                <div className={`flex items-center gap-5 ${sold ? "opacity-60" : ""}`}>
                                    <Thumb src={work.images[0]} width={64} height={80} />
                                    <div className="flex min-w-0 flex-col gap-1">
                                        <Link
                                            href={`/admin/works/${work.id}`}
                                            className="truncate text-card text-ink underline decoration-transparent underline-offset-4 transition-colors duration-150 hover:decoration-hairline"
                                        >
                                            {work.title}
                                        </Link>
                                        {meta && <span className="truncate text-meta text-muted">{meta}</span>}
                                        {work.images.length === 0 && <span className="text-meta text-ink">Add a photo to show it on the site</span>}
                                    </div>
                                </div>
                            </td>
                            <td className="py-4 pl-6 text-card tabular-nums text-ink">
                                {work.price ? formatKsh(work.price) : <span className="text-meta text-muted">No price</span>}
                            </td>
                            <td className="py-4 pl-6">
                                <WorkStatusMark status={work.status} />
                            </td>
                            <td className="py-4 pl-6">
                                <WorkRowActions id={work.id} title={work.title} status={work.status} />
                            </td>
                        </tr>
                    );
                })}
            </tbody>
        </table>
    );
}

function WorksList({ works }: { works: Works }) {
    return (
        <ul className="flex flex-col border-t border-hairline lg:hidden">
            {works.map((work) => {
                const meta = cardMeta(work);
                return (
                    <li key={work.id} className="border-b border-hairline">
                        <Link
                            href={`/admin/works/${work.id}`}
                            className={`flex items-center gap-4 py-4 transition-opacity duration-150 active:opacity-70 ${
                                work.status === "sold" ? "opacity-60" : ""
                            }`}
                        >
                            <Thumb src={work.images[0]} width={64} height={80} />
                            <span className="flex min-w-0 flex-1 flex-col gap-1">
                                <span className="truncate text-card text-ink">{work.title}</span>
                                {meta && <span className="text-meta text-muted tabular-nums">{meta}</span>}
                                <span className="pt-1">
                                    {work.images.length === 0 ? (
                                        <span className="text-meta text-ink">Add a photo to show it on the site</span>
                                    ) : (
                                        <WorkStatusMark status={work.status} />
                                    )}
                                </span>
                            </span>
                            <span aria-hidden="true" className="flex size-11 shrink-0 items-center justify-end text-card text-muted">
                                ›
                            </span>
                        </Link>
                    </li>
                );
            })}
        </ul>
    );
}

// Phone banner from "Admin – Mobile – Works": the newest waiting order, one tap away.
// On desktop the header's "Orders (n)" does this job.
function NewOrdersBanner({ orders }: { orders: Awaited<ReturnType<typeof getPendingOrders>> }) {
    const newest = orders[0];
    const heading = orders.length === 1 ? "1 new order" : `${orders.length} new orders`;
    return (
        <Link
            href={`/admin/orders#${newest.number}`}
            className="flex min-h-14 items-center justify-between gap-4 rounded-ui border border-hairline bg-surface px-4 py-3 transition-colors duration-150 active:border-ink md:hidden"
        >
            <span className="flex min-w-0 flex-col gap-0.5">
                <span className="text-card text-ink">{heading}</span>
                <span className="truncate text-meta text-muted">
                    {orders.length > 1 && "Newest: "}
                    {newest.number} · {newest.customer.name} · {formatKsh(newest.total)}
                </span>
            </span>
            <span aria-hidden="true" className="text-card text-ink">
                →
            </span>
        </Link>
    );
}
