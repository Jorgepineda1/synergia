import { HrModuleProvider } from "@/features/rrhh/hr-module-provider";
import { HrModuleShell } from "@/features/rrhh/hr-module-shell";

export default function HrLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <HrModuleProvider>
      <HrModuleShell>{children}</HrModuleShell>
    </HrModuleProvider>
  );
}
