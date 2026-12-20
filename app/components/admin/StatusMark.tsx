import type { WorkStatus } from "@/models/GalleryWork";
import type { OrderStatus } from "@/models/Order";

// Status marks from design/SPEC.md §5: no colour, only filled or hollow dots in ink or muted.
type Mark = { label: string; dot: "filled" | "hollow"; tone: "ink" | "muted"; strong?: boolean };

const workMarks: Record<WorkStatus, Mark> = {
    available: { label: "Available", dot: "filled", tone: "ink" },
    reserved: { label: "Reserved", dot: "hollow", tone: "muted" },
    sold: { label: "Sold", dot: "filled", tone: "muted" },
};

const orderMarks: Record<OrderStatus, Mark> = {
    pending: { label: "Pending", dot: "hollow", tone: "ink", strong: true },
    confirmed: { label: "Confirmed", dot: "filled", tone: "ink" },
    completed: { label: "Completed", dot: "filled", tone: "muted" },
    cancelled: { label: "Cancelled", dot: "hollow", tone: "muted" },
};

function Dot({ mark }: { mark: Mark }) {
    const colour = mark.tone === "ink" ? "border-ink" : "border-muted";
    const fill = mark.dot === "filled" ? (mark.tone === "ink" ? "bg-ink" : "bg-muted") : "";
    return <span aria-hidden="true" className={`size-2 shrink-0 rounded-full border ${colour} ${fill}`} />;
}

function StatusMark({ mark, className }: { mark: Mark; className?: string }) {
    return (
        <span
            className={`inline-flex items-center gap-2 text-meta ${mark.tone === "ink" ? "text-ink" : "text-muted"} ${
                mark.strong ? "font-medium" : ""
            } ${className ?? ""}`}
        >
            <Dot mark={mark} />
            {mark.label}
        </span>
    );
}

export function WorkStatusMark({ status, className }: { status: WorkStatus; className?: string }) {
    return <StatusMark mark={workMarks[status]} className={className} />;
}

export function OrderStatusMark({ status, className }: { status: OrderStatus; className?: string }) {
    return <StatusMark mark={orderMarks[status]} className={className} />;
}
