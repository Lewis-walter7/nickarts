import Container from "../../../components/site/Container";
import OrdersList from "../../../components/admin/OrdersList";
import PageHeading from "../../../components/admin/PageHeading";
import { getAdminOrders } from "@/lib/admin";
import { isThisMonth } from "@/lib/adminFormat";

export const metadata = { title: "Orders" };

// Admin Orders (design/SPEC.md §5, Orders; frame "Admin – Orders").
export default async function AdminOrdersPage() {
    const orders = await getAdminOrders();
    const waiting = orders.filter((order) => order.status === "pending").length;
    const thisMonth = orders.filter((order) => isThisMonth(order.createdAt)).length;
    const summary =
        orders.length === 0
            ? undefined
            : `${waiting > 0 ? `${waiting} waiting for you` : "Nothing waiting"} · ${thisMonth} this month`;

    return (
        <Container className="mt-8 flex flex-col gap-8 md:mt-12 md:gap-12">
            <PageHeading title="Orders" summary={summary} />
            {orders.length === 0 ? (
                <p className="max-w-story border-t border-hairline pt-6 text-story text-muted">
                    No orders yet. When someone checks out, the order shows up here and in your email. The pieces stay on
                    the site until you confirm.
                </p>
            ) : (
                <OrdersList orders={orders} />
            )}
        </Container>
    );
}
