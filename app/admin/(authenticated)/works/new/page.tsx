import WorkForm from "../../../../components/admin/WorkForm";
import { requireAdmin } from "@/lib/admin";

export const metadata = { title: "Add work" };

export default async function NewWorkPage() {
    await requireAdmin();
    return <WorkForm />;
}
