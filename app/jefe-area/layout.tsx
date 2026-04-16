import { JefeAreaModuleProvider } from "@/features/jefe-area/jefe-area-module-provider";
import { JefeAreaModuleShell } from "@/features/jefe-area/jefe-area-module-shell";

export default function JefeAreaLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <JefeAreaModuleProvider>
      <JefeAreaModuleShell>{children}</JefeAreaModuleShell>
    </JefeAreaModuleProvider>
  );
}
