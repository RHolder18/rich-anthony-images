import AdminNav from "@/app/components/admin/AdminNav";
import { requireAdmin } from "@/lib/supabase/auth";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdmin();

  return (
    <div className="admin-shell min-h-screen bg-zinc-950 text-white">
      <AdminNav />
      <div className="mx-auto max-w-7xl px-10 py-16">{children}</div>
    </div>
  );
}
