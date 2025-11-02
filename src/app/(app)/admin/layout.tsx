// src/app/(app)/admin/layout.tsx
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { createServer } from "@/lib/supabase/server"; // <-- FIXED
import { redirect } from "next/navigation";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createServer(); // <-- FIXED (added await)
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") {
    return redirect("/app");
  }

  return (
    <div className="grid h-[calc(100vh-var(--top-bar-height))] md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
      <div className="hidden border-r bg-background md:block">
        <AdminSidebar />
      </div>
      <main className="flex-1 overflow-y-auto p-6">{children}</main>
    </div>
  );
}