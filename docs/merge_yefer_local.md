# Merge con `origin/Yefer-local`

## Qué conservar

- Conservar los cambios de RLS y vínculo con Supabase Auth:
  - `src/models/user.py`
  - `migrations/versions/4b7f8e9a1c2d_add_supabase_auth_link_and_rls.py`
  - `docs/supabase_rls.sql`
- Conservar en roles la administración de permisos por `permission_ids`.
- Conservar en usuarios la regla de que solo `ROOT` puede cambiar `role_id`, `cargo_id` y `state`.

## Qué aceptar de `origin/Yefer-local`

- La migración `f762bf4c0432_create_solicitudes_tables.py`
- Los modelos nuevos relacionados con solicitudes y activos

## Qué no aceptar tal cual

- Eliminar `permission_ids` de `src/schemas/role.py`
- Eliminar la lógica de actualización de `role.permisos` en `src/services/role_service.py`
- Reintroducir `POST /roles/assign/{role_id}/users/{user_id}`

## Conflictos esperados

### `src/routes/roles.py`

- Mantener sin el endpoint `assign_role_to_user`.

### `src/services/role_service.py`

- Mantener `update_role()` con soporte para `permission_ids`.
- Mantener sin `assign_role_to_user()`.

### `src/schemas/role.py`

- Mantener `permission_ids: list[int] | None`.

### `migrations/versions/`

Después del merge tendrás dos heads:

- `4b7f8e9a1c2d_add_supabase_auth_link_and_rls.py`
- `f762bf4c0432_create_solicitudes_tables.py`

Debes crear una merge revision de Alembic.

## Pasos recomendados

1. Trae la otra rama:

```bash
git fetch origin
git merge origin/Yefer-local
```

2. Resuelve conflictos con estas decisiones:

```text
roles.py: dejar sin assign_role_to_user
role_service.py: dejar permission_ids, quitar assign_role_to_user
role.py schema: dejar permission_ids
users.py: dejar validación ROOT sobre role/cargo/state
```

3. Crea merge revision de Alembic:

```bash
alembic merge -m "merge rls and solicitudes heads" 4b7f8e9a1c2d f762bf4c0432
```

4. Revisa que la nueva merge revision solo una ramas y no ejecute SQL extra.

5. Aplica migraciones en una base de prueba:

```bash
alembic upgrade head
```

6. Si usarás frontend directo con Supabase, verifica:

- Existe `users.auth_user_id`
- Cada usuario de negocio está vinculado con `auth.users.id`
- RLS quedó activo en las tablas protegidas

7. Haz pruebas mínimas:

- `ROOT` puede crear/editar roles y permisos
- `ROOT` puede asignar rol a usuario usando `PUT /users/{id}`
- Un usuario normal puede editar su perfil, pero no `role_id`, `cargo_id`, `state`, `is_active`
- Lectura de permisos actuales sigue funcionando

## Ajustes sugeridos tras el merge

- Renombrar modelos nuevos a nombres de archivo consistentes en minúscula:
  - `Activo.py` -> `activo.py`
  - `ActivoSolicitud.py` -> `activo_solicitud.py`
  - `HistoriaSolicitud.py` -> `historia_solicitud.py`
- Renombrar clase `solicitud` a `Solicitud`
- Completar relaciones ORM y agregar schemas/routes/services para solicitudes
- Definir RLS para las nuevas tablas cuando cierres la lógica de negocio de solicitudes
