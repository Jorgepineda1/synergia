import { AreaOperatorAssetsListView } from "@/features/area-operator/views/area-operator-assets-list-view";
import { AreaOperatorAssignAssetsView } from "@/features/area-operator/views/area-operator-assign-assets-view";

export default function AreaOperatorAssetsPage() {
  return (
    <div className="space-y-6">
      <AreaOperatorAssetsListView />
      <AreaOperatorAssignAssetsView />
    </div>
  );
}
