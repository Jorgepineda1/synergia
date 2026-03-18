"""add supabase auth link and rls policies

Revision ID: 4b7f8e9a1c2d
Revises: e7c0cfcb28e4
Create Date: 2026-03-17 10:00:00.000000

"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


# revision identifiers, used by Alembic.
revision: str = "4b7f8e9a1c2d"
down_revision: Union[str, Sequence[str], None] = "e7c0cfcb28e4"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


HELPER_FUNCTIONS_SQL = """
CREATE OR REPLACE FUNCTION public.current_app_user_id()
RETURNS integer
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT u.id
  FROM public.users u
  WHERE u.auth_user_id = auth.uid()
    AND u.state = TRUE
    AND u.is_active = TRUE
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.current_app_role_id()
RETURNS integer
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT u.role_id
  FROM public.users u
  WHERE u.auth_user_id = auth.uid()
    AND u.state = TRUE
    AND u.is_active = TRUE
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.current_app_cargo_id()
RETURNS integer
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT u.cargo_id
  FROM public.users u
  WHERE u.auth_user_id = auth.uid()
    AND u.state = TRUE
    AND u.is_active = TRUE
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.current_app_area_id()
RETURNS integer
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT c.area_id
  FROM public.users u
  JOIN public.cargos c ON c.id = u.cargo_id
  WHERE u.auth_user_id = auth.uid()
    AND u.state = TRUE
    AND u.is_active = TRUE
    AND c.state = TRUE
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.current_app_role()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT r.name
  FROM public.users u
  JOIN public.roles r ON r.id = u.role_id
  WHERE u.auth_user_id = auth.uid()
    AND u.state = TRUE
    AND u.is_active = TRUE
    AND r.state = TRUE
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.is_root()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(public.current_app_role() = 'ROOT', FALSE);
$$;

CREATE OR REPLACE FUNCTION public.is_rrhh_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(public.current_app_role() = 'RRHH_ADMIN', FALSE);
$$;

CREATE OR REPLACE FUNCTION public.can_manage_catalogs()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(public.is_root() OR public.is_rrhh_admin(), FALSE);
$$;

GRANT EXECUTE ON FUNCTION public.current_app_user_id() TO authenticated;
GRANT EXECUTE ON FUNCTION public.current_app_role_id() TO authenticated;
GRANT EXECUTE ON FUNCTION public.current_app_cargo_id() TO authenticated;
GRANT EXECUTE ON FUNCTION public.current_app_area_id() TO authenticated;
GRANT EXECUTE ON FUNCTION public.current_app_role() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_root() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_rrhh_admin() TO authenticated;
GRANT EXECUTE ON FUNCTION public.can_manage_catalogs() TO authenticated;
"""


USERS_TRIGGER_SQL = """
CREATE OR REPLACE FUNCTION public.enforce_users_write_rules()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authenticated user required';
  END IF;

  IF TG_OP = 'UPDATE' THEN
    IF OLD.auth_user_id = auth.uid() AND (NEW.state = FALSE OR NEW.is_active = FALSE) THEN
      RAISE EXCEPTION 'Users cannot deactivate themselves';
    END IF;

    IF NOT public.is_root() THEN
      IF OLD.auth_user_id IS DISTINCT FROM auth.uid() THEN
        RAISE EXCEPTION 'Only ROOT can update other users';
      END IF;

      IF NEW.role_id IS DISTINCT FROM OLD.role_id
         OR NEW.cargo_id IS DISTINCT FROM OLD.cargo_id
         OR NEW.state IS DISTINCT FROM OLD.state
         OR NEW.is_active IS DISTINCT FROM OLD.is_active
         OR NEW.auth_user_id IS DISTINCT FROM OLD.auth_user_id THEN
        RAISE EXCEPTION 'Only ROOT can modify role, cargo, state, active flag or auth link';
      END IF;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_enforce_users_write_rules ON public.users;
CREATE TRIGGER trg_enforce_users_write_rules
BEFORE UPDATE ON public.users
FOR EACH ROW
EXECUTE FUNCTION public.enforce_users_write_rules();
"""


RLS_SQL = """
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.permisos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.role_permisos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gerencia ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.areas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cargos ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS users_select_self ON public.users;
CREATE POLICY users_select_self
ON public.users
FOR SELECT
TO authenticated
USING (auth_user_id = auth.uid());

DROP POLICY IF EXISTS users_select_active_admin ON public.users;
CREATE POLICY users_select_active_admin
ON public.users
FOR SELECT
TO authenticated
USING (public.can_manage_catalogs() AND state = TRUE AND is_active = TRUE);

DROP POLICY IF EXISTS users_select_all_root ON public.users;
CREATE POLICY users_select_all_root
ON public.users
FOR SELECT
TO authenticated
USING (public.is_root());

DROP POLICY IF EXISTS users_insert_root ON public.users;
CREATE POLICY users_insert_root
ON public.users
FOR INSERT
TO authenticated
WITH CHECK (public.is_root());

DROP POLICY IF EXISTS users_update_self_or_root ON public.users;
CREATE POLICY users_update_self_or_root
ON public.users
FOR UPDATE
TO authenticated
USING (public.is_root() OR auth_user_id = auth.uid())
WITH CHECK (public.is_root() OR auth_user_id = auth.uid());

DROP POLICY IF EXISTS roles_select_own_role ON public.roles;
CREATE POLICY roles_select_own_role
ON public.roles
FOR SELECT
TO authenticated
USING (id = public.current_app_role_id() AND state = TRUE);

DROP POLICY IF EXISTS roles_select_active_admin ON public.roles;
CREATE POLICY roles_select_active_admin
ON public.roles
FOR SELECT
TO authenticated
USING (public.can_manage_catalogs() AND state = TRUE);

DROP POLICY IF EXISTS roles_select_all_root ON public.roles;
CREATE POLICY roles_select_all_root
ON public.roles
FOR SELECT
TO authenticated
USING (public.is_root());

DROP POLICY IF EXISTS roles_insert_root ON public.roles;
CREATE POLICY roles_insert_root
ON public.roles
FOR INSERT
TO authenticated
WITH CHECK (public.is_root());

DROP POLICY IF EXISTS roles_update_root ON public.roles;
CREATE POLICY roles_update_root
ON public.roles
FOR UPDATE
TO authenticated
USING (public.is_root())
WITH CHECK (public.is_root());

DROP POLICY IF EXISTS permisos_select_current_user ON public.permisos;
CREATE POLICY permisos_select_current_user
ON public.permisos
FOR SELECT
TO authenticated
USING (
  state = TRUE
  AND EXISTS (
    SELECT 1
    FROM public.role_permisos rp
    WHERE rp.permiso_id = permisos.id
      AND rp.role_id = public.current_app_role_id()
  )
);

DROP POLICY IF EXISTS permisos_select_all_root ON public.permisos;
CREATE POLICY permisos_select_all_root
ON public.permisos
FOR SELECT
TO authenticated
USING (public.is_root());

DROP POLICY IF EXISTS permisos_insert_root ON public.permisos;
CREATE POLICY permisos_insert_root
ON public.permisos
FOR INSERT
TO authenticated
WITH CHECK (public.is_root());

DROP POLICY IF EXISTS permisos_update_root ON public.permisos;
CREATE POLICY permisos_update_root
ON public.permisos
FOR UPDATE
TO authenticated
USING (public.is_root())
WITH CHECK (public.is_root());

DROP POLICY IF EXISTS role_permisos_select_current_role ON public.role_permisos;
CREATE POLICY role_permisos_select_current_role
ON public.role_permisos
FOR SELECT
TO authenticated
USING (role_id = public.current_app_role_id() OR public.is_root());

DROP POLICY IF EXISTS role_permisos_insert_root ON public.role_permisos;
CREATE POLICY role_permisos_insert_root
ON public.role_permisos
FOR INSERT
TO authenticated
WITH CHECK (public.is_root());

DROP POLICY IF EXISTS role_permisos_delete_root ON public.role_permisos;
CREATE POLICY role_permisos_delete_root
ON public.role_permisos
FOR DELETE
TO authenticated
USING (public.is_root());

DROP POLICY IF EXISTS gerencia_select_active_authenticated ON public.gerencia;
CREATE POLICY gerencia_select_active_authenticated
ON public.gerencia
FOR SELECT
TO authenticated
USING (state = TRUE);

DROP POLICY IF EXISTS gerencia_select_all_root ON public.gerencia;
CREATE POLICY gerencia_select_all_root
ON public.gerencia
FOR SELECT
TO authenticated
USING (public.is_root());

DROP POLICY IF EXISTS gerencia_insert_root ON public.gerencia;
CREATE POLICY gerencia_insert_root
ON public.gerencia
FOR INSERT
TO authenticated
WITH CHECK (public.is_root());

DROP POLICY IF EXISTS gerencia_update_root ON public.gerencia;
CREATE POLICY gerencia_update_root
ON public.gerencia
FOR UPDATE
TO authenticated
USING (public.is_root())
WITH CHECK (public.is_root());

DROP POLICY IF EXISTS areas_select_current_user_area ON public.areas;
CREATE POLICY areas_select_current_user_area
ON public.areas
FOR SELECT
TO authenticated
USING (id = public.current_app_area_id() AND state = TRUE);

DROP POLICY IF EXISTS areas_select_active_admin ON public.areas;
CREATE POLICY areas_select_active_admin
ON public.areas
FOR SELECT
TO authenticated
USING (public.can_manage_catalogs() AND state = TRUE);

DROP POLICY IF EXISTS areas_select_all_root ON public.areas;
CREATE POLICY areas_select_all_root
ON public.areas
FOR SELECT
TO authenticated
USING (public.is_root());

DROP POLICY IF EXISTS areas_insert_root ON public.areas;
CREATE POLICY areas_insert_root
ON public.areas
FOR INSERT
TO authenticated
WITH CHECK (public.is_root());

DROP POLICY IF EXISTS areas_update_root ON public.areas;
CREATE POLICY areas_update_root
ON public.areas
FOR UPDATE
TO authenticated
USING (public.is_root())
WITH CHECK (public.is_root());

DROP POLICY IF EXISTS cargos_select_current_user_cargo ON public.cargos;
CREATE POLICY cargos_select_current_user_cargo
ON public.cargos
FOR SELECT
TO authenticated
USING (id = public.current_app_cargo_id() AND state = TRUE);

DROP POLICY IF EXISTS cargos_select_active_admin ON public.cargos;
CREATE POLICY cargos_select_active_admin
ON public.cargos
FOR SELECT
TO authenticated
USING (public.can_manage_catalogs() AND state = TRUE);

DROP POLICY IF EXISTS cargos_select_all_root ON public.cargos;
CREATE POLICY cargos_select_all_root
ON public.cargos
FOR SELECT
TO authenticated
USING (public.is_root());

DROP POLICY IF EXISTS cargos_insert_root ON public.cargos;
CREATE POLICY cargos_insert_root
ON public.cargos
FOR INSERT
TO authenticated
WITH CHECK (public.is_root());

DROP POLICY IF EXISTS cargos_update_root ON public.cargos;
CREATE POLICY cargos_update_root
ON public.cargos
FOR UPDATE
TO authenticated
USING (public.is_root())
WITH CHECK (public.is_root());
"""


def upgrade() -> None:
    op.add_column(
        "users",
        sa.Column("auth_user_id", postgresql.UUID(as_uuid=True), nullable=True),
    )
    op.create_index(op.f("ix_users_auth_user_id"), "users", ["auth_user_id"], unique=True)
    op.execute(
        """
        ALTER TABLE public.users
        ADD CONSTRAINT fk_users_auth_user
        FOREIGN KEY (auth_user_id)
        REFERENCES auth.users (id)
        ON DELETE SET NULL
        """
    )

    op.execute(HELPER_FUNCTIONS_SQL)
    op.execute(USERS_TRIGGER_SQL)
    op.execute(RLS_SQL)


def downgrade() -> None:
    op.execute(
        """
        DROP POLICY IF EXISTS cargos_update_root ON public.cargos;
        DROP POLICY IF EXISTS cargos_insert_root ON public.cargos;
        DROP POLICY IF EXISTS cargos_select_all_root ON public.cargos;
        DROP POLICY IF EXISTS cargos_select_active_admin ON public.cargos;
        DROP POLICY IF EXISTS cargos_select_current_user_cargo ON public.cargos;

        DROP POLICY IF EXISTS areas_update_root ON public.areas;
        DROP POLICY IF EXISTS areas_insert_root ON public.areas;
        DROP POLICY IF EXISTS areas_select_all_root ON public.areas;
        DROP POLICY IF EXISTS areas_select_active_admin ON public.areas;
        DROP POLICY IF EXISTS areas_select_current_user_area ON public.areas;

        DROP POLICY IF EXISTS gerencia_update_root ON public.gerencia;
        DROP POLICY IF EXISTS gerencia_insert_root ON public.gerencia;
        DROP POLICY IF EXISTS gerencia_select_all_root ON public.gerencia;
        DROP POLICY IF EXISTS gerencia_select_active_authenticated ON public.gerencia;

        DROP POLICY IF EXISTS role_permisos_delete_root ON public.role_permisos;
        DROP POLICY IF EXISTS role_permisos_insert_root ON public.role_permisos;
        DROP POLICY IF EXISTS role_permisos_select_current_role ON public.role_permisos;

        DROP POLICY IF EXISTS permisos_update_root ON public.permisos;
        DROP POLICY IF EXISTS permisos_insert_root ON public.permisos;
        DROP POLICY IF EXISTS permisos_select_all_root ON public.permisos;
        DROP POLICY IF EXISTS permisos_select_current_user ON public.permisos;

        DROP POLICY IF EXISTS roles_update_root ON public.roles;
        DROP POLICY IF EXISTS roles_insert_root ON public.roles;
        DROP POLICY IF EXISTS roles_select_all_root ON public.roles;
        DROP POLICY IF EXISTS roles_select_active_admin ON public.roles;
        DROP POLICY IF EXISTS roles_select_own_role ON public.roles;

        DROP POLICY IF EXISTS users_update_self_or_root ON public.users;
        DROP POLICY IF EXISTS users_insert_root ON public.users;
        DROP POLICY IF EXISTS users_select_all_root ON public.users;
        DROP POLICY IF EXISTS users_select_active_admin ON public.users;
        DROP POLICY IF EXISTS users_select_self ON public.users;

        DROP TRIGGER IF EXISTS trg_enforce_users_write_rules ON public.users;
        DROP FUNCTION IF EXISTS public.enforce_users_write_rules();

        DROP FUNCTION IF EXISTS public.can_manage_catalogs();
        DROP FUNCTION IF EXISTS public.is_rrhh_admin();
        DROP FUNCTION IF EXISTS public.is_root();
        DROP FUNCTION IF EXISTS public.current_app_role();
        DROP FUNCTION IF EXISTS public.current_app_area_id();
        DROP FUNCTION IF EXISTS public.current_app_cargo_id();
        DROP FUNCTION IF EXISTS public.current_app_role_id();
        DROP FUNCTION IF EXISTS public.current_app_user_id();
        """
    )

    op.drop_constraint("fk_users_auth_user", "users", type_="foreignkey")
    op.drop_index(op.f("ix_users_auth_user_id"), table_name="users")
    op.drop_column("users", "auth_user_id")
