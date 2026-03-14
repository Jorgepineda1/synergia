"use client";

import { useParams } from "next/navigation";

import { AdminRoleDetailView } from "@/features/admin/admin-role-detail-view";

export default function AdminRoleDetailPage() {
  const params = useParams<{ roleId: string }>();
  const roleId = Number(params.roleId);

  return <AdminRoleDetailView roleId={roleId} />;
}
