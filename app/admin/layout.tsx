// Legacy dark theme for the admin (login and dashboard), kept until the admin
// is restyled to the Paper "Admin" frames (see design/SPEC.md, section 5).
export default function AdminRootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <div className="legacy-theme">{children}</div>;
}
