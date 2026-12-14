import { PortalShell } from "@/components/portal/portal-shell";
import { MANAGER_NAV } from "@/config/navigation";

export function ManagerLayout() {
  return <PortalShell nav={MANAGER_NAV} homePath="/manager" roleLabel="Manager" />;
}
