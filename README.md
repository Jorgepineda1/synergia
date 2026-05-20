# Backend Onboarding Manager (Sprint 1)

Backend del sistema interno de gestión de onboarding para la Cooperativa de Financiamiento Sinergia Financiera.

En este primer sprint el objetivo es dejar lista la base del backend con:

- `FastAPI`
- `PostgreSQL`
- gestión de `usuarios` y `roles` (RBAC básico)
- `login` funcional (sin JWT por ahora)

## Alcance Sprint 1

- Configuración base de proyecto en FastAPI
- Conexión a PostgreSQL con SQLAlchemy
- Modelos `User` y `Role` con relación muchos-usuarios-a-un-rol
- Endpoints de autenticación (`login`, `me`)
- Endpoints de usuarios y roles protegidos por roles
- Seed inicial de roles y usuario administrador

## Stack Tecnológico

- Python 3.12+ (compatible con tu entorno local)
- FastAPI
- SQLAlchemy 2.x
- PostgreSQL
- Pydantic Settings
- Passlib (`bcrypt`)
- Docker / Docker Compose (opcional para levantar Postgres o toda la app)

## Estructura del Proyecto

```text
src/
  main.py                 # punto de entrada FastAPI
  dependencies/
    deps.py               # auth Basic + autorización por roles
  models/
    user.py               # modelo User (FK role_id)
    role.py               # modelo Role
  schemas/
    auth.py               # DTOs de login
    user.py               # DTOs de usuario
    role.py               # DTOs de rol
  routes/
    health.py             # healthcheck
    auth.py               # endpoints de autenticación
    users.py              # endpoints de usuarios
    roles.py              # endpoints de roles
  services/
    auth_service.py       # lógica de login / serialización pública
    user_service.py       # lógica de usuarios
    role_service.py       # lógica de roles
  settings/
    config.py             # variables de entorno
    database.py           # engine/session SQLAlchemy
    security.py           # hash y verificación de password
    init_data.py          # seed inicial de roles y admin
```

## Variables de Entorno

Usa `.env.example` como base:

```bash
cp .env.example .env
```

Variables principales:

- `DATABASE_URL`: conexión a PostgreSQL
- `CORS_ALLOW_ORIGINS`: lista separada por comas para habilitar el frontend (ej. `http://localhost:3000`)
- `SEED_ADMIN_USERNAME`: usuario admin inicial
- `SEED_ADMIN_PASSWORD`: contraseña admin inicial
- `SEED_ADMIN_EMAIL`: email admin inicial

Ejemplo (Postgres local o en Docker con puerto expuesto):

```env
DATABASE_URL=postgresql+psycopg://postgres:postgres@localhost:5432/onboarding_db
```

## Ejecución Local (Entorno Virtual)

```bash
cd /Users/nico/University/Lab_soft/Backend_Onboarding_Manager

python3 -m venv .venv
source .venv/bin/activate

pip install --upgrade pip
pip install -r requirements.txt
```

Levantar la app:

```bash
uvicorn src.main:app --reload
```

Docs:

- [Swagger UI](http://127.0.0.1:8000/docs)
- [ReDoc](http://127.0.0.1:8000/redoc)

## Levantar Solo PostgreSQL con Docker (App local)

Si quieres ejecutar la API en tu `.venv` pero usar Postgres en Docker:

```bash
docker compose up -d db
```

Ver logs:

```bash
docker compose logs -f db
```

Asegúrate de que tu `.env` tenga:

```env
DATABASE_URL=postgresql+psycopg://postgres:postgres@localhost:5432/onboarding_db
```

Luego ejecuta la app local:

```bash
source .venv/bin/activate
uvicorn src.main:app --reload
```

## Levantar Todo con Docker (API + Postgres)

```bash
docker compose up --build
```

La API quedará en:

- [http://localhost:8000/docs](http://localhost:8000/docs)

## Migraciones con Alembic

Antes de levantar la API, aplica migraciones:

```bash
alembic upgrade head
```

Para crear una nueva migración a partir de cambios en modelos:

```bash
alembic revision --autogenerate -m "descripcion_del_cambio"
alembic upgrade head
```

## Seed Inicial (Automático)

Al iniciar la app:

- crea roles por defecto si no existen
- crea un usuario administrador inicial si no existe

Roles por defecto:

- `ROOT`
- `RRHH`
- `JEFE_INMEDIATO`
- `OPERADOR_AREA`

Resumen real de acceso por rol:

- `ROOT`: acceso total a endpoints administrativos y de configuración.
- `RRHH`: consulta catálogos activos de roles, usuarios, áreas y cargos; además gestiona empleados.
- `JEFE_INMEDIATO`: sin endpoints exclusivos en la versión actual.
- `OPERADOR_AREA`: sin endpoints exclusivos en la versión actual.

Credenciales por defecto (configurables por `.env`):

- Usuario: `admin`
- Contraseña: `admin123`

## Autenticación (Sprint 1)

Por decisión del sprint, **no se usa JWT** todavía.

Se maneja:

- `POST /api/auth/login` para validar credenciales
- `Basic Auth` para endpoints protegidos (`/users`, `/roles`, etc.)

## Endpoints Disponibles

### Health

- `GET /api/health`

### Auth

- `POST /api/auth/login`
- `GET /api/auth/me` (requiere Basic Auth)

### Matriz de acceso real por endpoint

#### Auth y utilitarios

- `GET /api/health` (público)
- `POST /api/auth/login` (público)
- `GET /api/auth/me` (usuario autenticado)

#### Roles

- `GET /api/roles/all` (`ROOT`)
- `GET /api/roles/` (`ROOT`, `RRHH`)
- `GET /api/roles/{role_id}` (`ROOT`, `RRHH`)
- `POST /api/roles/` (`ROOT`)
- `PUT /api/roles/{role_id}` (`ROOT`)
- `DELETE /api/roles/{role_id}` (`ROOT`)

#### Usuarios

- `GET /api/users/me` (usuario autenticado)
- `GET /api/users/all` (`ROOT`)
- `GET /api/users/` (`ROOT`, `RRHH`)
- `GET /api/users/{user_id}` (`ROOT`)
- `POST /api/users/` (`ROOT`)
- `PUT /api/users/{user_id}` (`ROOT` o el propio usuario; solo `ROOT` puede cambiar rol, cargo o asociación laboral)
- `DELETE /api/users/{user_id}` (`ROOT`)
- `POST /api/users/{user_id}/reactivate` (`ROOT`)

#### Permisos

- `GET /api/permissions/current` (usuario autenticado)
- `GET /api/permissions/all` (`ROOT`)
- `GET /api/permissions/` (`ROOT`)
- `GET /api/permissions/{permiso_id}` (`ROOT`)
- `POST /api/permissions/` (`ROOT`)
- `PUT /api/permissions/{permiso_id}` (`ROOT`)
- `DELETE /api/permissions/{permiso_id}` (`ROOT`)

#### Gerencias

- `GET /api/gerencias/` (público)
- `GET /api/gerencias/{gerencia_id}` (público)
- `GET /api/gerencias/all` (`ROOT`)
- `POST /api/gerencias/` (`ROOT`)
- `PUT /api/gerencias/{gerencia_id}` (`ROOT`)
- `DELETE /api/gerencias/{gerencia_id}` (`ROOT`)

#### Áreas

- `GET /api/areas/current` (usuario autenticado)
- `GET /api/areas/all` (`ROOT`)
- `GET /api/areas/` (`ROOT`, `RRHH`)
- `GET /api/areas/{area_id}` (`ROOT`, `RRHH`)
- `POST /api/areas/` (`ROOT`)
- `PUT /api/areas/{area_id}` (`ROOT`)
- `DELETE /api/areas/{area_id}` (`ROOT`)

#### Cargos

- `GET /api/cargos/current` (usuario autenticado)
- `GET /api/cargos/all` (`ROOT`)
- `GET /api/cargos/` (`ROOT`, `RRHH`)
- `GET /api/cargos/{cargo_id}` (`ROOT`, `RRHH`)
- `POST /api/cargos/` (`ROOT`)
- `PUT /api/cargos/{cargo_id}` (`ROOT`)
- `DELETE /api/cargos/{cargo_id}` (`ROOT`)

#### Empleados

- `GET /api/empleados/current` (usuario autenticado)
- `GET /api/empleados/all` (`ROOT`)
- `GET /api/empleados/` (`ROOT`, `RRHH`)
- `GET /api/empleados/{empleado_id}` (`ROOT`, `RRHH`)
- `POST /api/empleados/` (`ROOT`, `RRHH`)
- `PUT /api/empleados/{empleado_id}` (`ROOT`, `RRHH`)
- `DELETE /api/empleados/{empleado_id}` (`ROOT`)

## Ejemplos de Uso

### Login

`POST /api/auth/login`

```json
{
  "username": "admin",
  "password": "admin123"
}
```

### Crear Rol (con Basic Auth)

`POST /api/roles/`

```json
{
  "name": "SG_OPERATOR",
  "description": "Operador de Servicios Generales"
}
```

### Crear Usuario (con Basic Auth de `ROOT`)

`POST /api/users/`

```json
{
  "username": "rrhh1",
  "email": "rrhh1@empresa.com",
  "full_name": "Admin RRHH",
  "password": "secret123",
  "is_active": true,
  "role_id": 2
}
```

## Notas de Arquitectura

- `routes/` es la capa HTTP (FastAPI)
- `services/` concentra lógica de negocio y validaciones
- `models/` define entidades ORM
- `schemas/` define contratos de entrada/salida
- `dependencies/` contiene autenticación y autorización reutilizable

Esta separación facilita escalar el proyecto en los siguientes sprints (onboarding, tareas por área, notificaciones, plantillas, etc.).

## Próximos Pasos Recomendados

- Módulo `onboarding` (HU1 / HU2)
- Auditoría de cambios
- Tests (unitarios para `services` e integración para `routes`)
- JWT o sesión si el alcance futuro lo requiere
