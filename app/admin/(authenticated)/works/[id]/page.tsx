import { notFound } from "next/navigation";
import WorkForm from "../../../../components/admin/WorkForm";
import { getAdminWork } from "@/lib/admin";

export const metadata = { title: "Edit work" };

export default async function EditWorkPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const work = await getAdminWork(id);
    if (!work) notFound();
    return <WorkForm work={work} />;
}
