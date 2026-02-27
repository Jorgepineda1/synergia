# Frontend Onboarding Project

Base de frontend con:

- Next.js (App Router)
- React
- TypeScript
- Tailwind CSS

## Setup

Configura el backend objetivo (FastAPI) en `.env.local` si quieres sobrescribir el valor por defecto:

```bash
cp .env.example .env.local
```

```bash
npm install
npm run dev
```

## Comprobar entorno local

Puedes verificar si tienes lo necesario con:

```bash
node -v
npm -v
docker --version
```

Opcional (si quieres usar otros manejadores):

```bash
pnpm -v
yarn -v
```

En esta máquina actual:

- `node`: v24.13.1
- `npm`: 11.8.0
- `docker`: 29.2.1
- `pnpm`: no instalado
- `yarn`: no instalado

## Ejecutar con Docker (desarrollo)

```bash
docker compose up --build
```

La app quedará disponible en `http://localhost:3000`.

## Flujo Sprint 1 (frontend)

- Login contra `POST /api/v1/auth/login`
- Basic Auth persistido localmente (sin JWT, acorde al Sprint 1)
- Perfil autenticado (`GET /api/v1/auth/me`)
- Listado de roles y usuarios (`ROOT` / `RRHH_ADMIN`)
- Creación de roles y usuarios (`ROOT`)

## Ejecutar con Docker (producción)

Build de imagen:

```bash
docker build -t frontend-onboarding .
```

Run:

```bash
docker run --rm -p 3000:3000 frontend-onboarding
```

## Siguiente paso

Adaptar este scaffold al contenido del thread de backend onboarding:

- endpoints
- modelos/responses
- autenticación
- flujo de onboarding
