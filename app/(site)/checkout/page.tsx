import type { Metadata } from "next";
import Checkout from "../../components/site/Checkout";

export const metadata: Metadata = {
    title: "Check out",
    robots: { index: false },
};

export default function CheckoutPage() {
    return <Checkout />;
}
