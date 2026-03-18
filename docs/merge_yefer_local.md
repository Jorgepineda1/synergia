# Integración de `origin/Yefer-local`

`origin/Yefer-local` no comparte historial con esta rama. No se debe usar `git merge origin/Yefer-local` porque Git lo interpreta como historias no relacionadas.

## Qué conservar

- Conservar los cambios de RLS y vínculo con Supabase Auth:
  - `src/models/user.py`
  - `migrations/versions/4b7f8e9a1c2d_add_supabase_auth_link_and_rls.py`
  - `docs/supabase_rls.sql`
- Conservar en roles la administración de permisos por `permission_ids`.
- Conservar en usuarios la regla de que solo `ROOT` puede cambiar `role_id`, `cargo_id` y `state`.

## Qué se portó manualmente de `origin/Yefer-local`

- Los modelos nuevos relacionados con solicitudes y activos
- La migración original `f762bf4c0432_create_solicitudes_tables.py`
- Una merge revision para unir las dos ramas de Alembic:
  - `migrations/versions/9d2a4c6e1b3f_add_solicitudes_tables.py`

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

## Pasos recomendados

1. No hagas `git merge origin/Yefer-local`.

2. Si quieres revisar el commit original, úsalo solo como referencia:

```bash
git fetch origin
git show origin/Yefer-local
```

3. Si más adelante quieres copiar algo adicional desde ese commit suelto, trae archivos puntuales, no el historial:

```bash
git checkout origin/Yefer-local -- <ruta_del_archivo>
```

4. La parte útil de solicitudes ya quedó integrada en esta rama. Conserva estas decisiones:

```text
roles.py: dejar sin assign_role_to_user
role_service.py: dejar permission_ids, quitar assign_role_to_user
role.py schema: dejar permission_ids
users.py: dejar validación ROOT sobre role/cargo/state
```

5. Aplica migraciones en una base de prueba:

```bash
alembic upgrade head
```

Si tu base estaba atascada con `Can't locate revision identified by 'f762bf4c0432'`, este cambio justamente lo corrige.

6. Si usarás frontend directo con Supabase, verifica:

- Existe `users.auth_user_id`
- Cada usuario de negocio está vinculado con `auth.users.id`
- RLS quedó activo en las tablas protegidas

7. Haz pruebas mínimas:

- `ROOT` puede crear/editar roles y permisos
- `ROOT` puede asignar rol a usuario usando `PUT /users/{id}`
- Un usuario normal puede editar su perfil, pero no `role_id`, `cargo_id`, `state`, `is_active`
- Lectura de permisos actuales sigue funcionando

## Ajustes sugeridos después de estabilizar

- Renombrar modelos nuevos a nombres de archivo consistentes en minúscula:
  - ya quedaron creados como `activo.py`, `activo_solicitud.py`, `historia_solicitud.py`
- Ya quedó renombrada la clase `Solicitud`
- Completar relaciones ORM y agregar schemas/routes/services para solicitudes
- Definir RLS para las nuevas tablas cuando cierres la lógica de negocio de solicitudes
