"use client";

import { JefeAreaOnboardingDetailView } from "@/features/jefe-area/views/jefe-area-onboarding-detail-view";
import { useParams } from "next/navigation";

export default function JefeAreaOnboardingDetailPage() {
  const params = useParams();
  const procesoId = parseInt(params.id as string, 10);

  if (!procesoId || isNaN(procesoId)) {
    return <div>ID de proceso inválido</div>;
  }

  return <JefeAreaOnboardingDetailView procesoId={procesoId} />;
}
