import { AreaOperatorModuleProvider } from "@/features/area-operator/area-operator-module-provider";
import { AreaOperatorModuleShell } from "@/features/area-operator/area-operator-module-shell";

export default function AreaOperatorLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <AreaOperatorModuleProvider>
      <AreaOperatorModuleShell>{children}</AreaOperatorModuleShell>
    </AreaOperatorModuleProvider>
  );
}
