// The hairline list from the About frame (design/SPEC.md §3, About): label on the
// left in muted, value on the right in ink. A value with an href is a link.
export interface InfoItem {
    label: string;
    value: string;
    href?: string;
}

export default function InfoList({ items, className }: { items: InfoItem[]; className?: string }) {
    return (
        <dl className={`flex w-full flex-col border-t border-hairline md:max-w-story ${className ?? ""}`}>
            {items.map((item) => {
                const external = item.href?.startsWith("http");
                return (
                    <div key={item.label} className="flex justify-between gap-6 border-b border-hairline py-3.5 text-meta">
                        <dt className="text-muted">{item.label}</dt>
                        <dd className="text-right font-medium text-ink">
                            {item.href ? (
                                <a
                                    href={item.href}
                                    {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                                    className="underline decoration-transparent underline-offset-4 transition-colors duration-150 hover:decoration-ink"
                                >
                                    {item.value}
                                </a>
                            ) : (
                                item.value
                            )}
                        </dd>
                    </div>
                );
            })}
        </dl>
    );
}
