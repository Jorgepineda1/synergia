"use client";

import { DataTable } from "@/components/ui/data-table";
import { PillBadge } from "@/components/ui/pill-badge";
import { Panel } from "@/components/ui/panel";
import { CreateUserForm } from "@/features/admin/users/create-user-form";
import { EditUserForm } from "@/features/admin/users/edit-user-form";
import { createUserColumns } from "@/features/admin/users/user-table-columns";
import { useUserEditor } from "@/features/admin/users/use-user-editor";
import type { UsersPanelProps } from "@/features/admin/users/types";
import { usersFiltersConfig, usersSearchConfig } from "@/lib/table-configs/admin/users-table";

export function UsersPanel({
  users,
  employees,
  roles,
  gerencias,
  cargos,
  availableCargos,
  canCreateUsers,
  canUpdateUsers,
  loading,
  dataLoading,
  userForm,
  setUserForm,
  onCreateUser,
  onUpdateUser,
  onSelectRole,
  onSelectGerencia
}: UsersPanelProps) {
  const userEditor = useUserEditor(users, roles, onUpdateUser);
  const userColumns = createUserColumns({
    canUpdateUsers,
    onEditUser: userEditor.openEditor
  });

  return (
    <Panel title="Usuarios" right={<PillBadge label={`${users.length} registros`} />}>
      {canUpdateUsers && userEditor.selectedUser ? (
        <EditUserForm
          selectedUser={userEditor.selectedUser}
          employees={employees}
          gerencias={gerencias}
          cargos={cargos}
          roles={roles}
          form={userEditor.form}
          updating={userEditor.updating}
          error={userEditor.error}
          notice={userEditor.notice}
          onCancel={userEditor.resetEditorState}
          onSubmit={userEditor.submit}
          onFormChange={userEditor.setForm}
        />
      ) : null}

      <DataTable
        loading={dataLoading}
        columns={userColumns}
        rows={users}
        rowKey={(user) => user.id}
        search={usersSearchConfig}
        filters={usersFiltersConfig}
        initialPageSize={5}
        emptyMessage="No hay usuarios para los filtros seleccionados."
      />

      {canCreateUsers ? (
        <CreateUserForm
          availableCargos={availableCargos}
          cargos={cargos}
          employees={employees}
          gerencias={gerencias}
          loading={loading}
          onCreateUser={onCreateUser}
          onSelectGerencia={onSelectGerencia}
          onSelectRole={onSelectRole}
          roles={roles}
          setUserForm={setUserForm}
          userForm={userForm}
        />
      ) : null}
    </Panel>
  );
}
