import { redirect } from "next/navigation";
import AdminHeader from "../../components/admin/AdminHeader";
import SiteToaster from "../../components/site/SiteToaster";
import { getPendingOrders, requireAdmin } from "@/lib/admin";
import dbConnect from "@/lib/db";
import User from "@/models/User";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
    const session = await requireAdmin();

    // A deleted user's session stops working straight away.
    await dbConnect();
    const userExists = await User.exists({ _id: session.userId });
    if (!userExists) redirect("/admin/login");

    const pending = await getPendingOrders();

    return (
        <div className="flex min-h-screen flex-col">
            <AdminHeader pendingCount={pending.length} />
            <main className="flex-1 pb-16">{children}</main>
            <SiteToaster />
        </div>
    );
}
