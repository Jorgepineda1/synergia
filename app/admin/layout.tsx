import { AdminModuleProvider } from "@/features/admin/admin-module-provider";
import { AdminModuleShell } from "@/features/admin/admin-module-shell";

export default function AdminLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <AdminModuleProvider>
      <AdminModuleShell>{children}</AdminModuleShell>
    </AdminModuleProvider>
  );
}
