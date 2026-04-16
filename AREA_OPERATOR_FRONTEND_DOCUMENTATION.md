# Frontend - Módulo Operador de Área

## Descripción
Se ha implementado un módulo completo de **Operador de Área** en el frontend que permite a los operadores gestionar empleados, solicitudes, asignación de activos y procesos de onboarding de su área específica.

## Estructura de Archivos Creados

### 1. Tipos TypeScript
**Archivo:** `lib/types/area-operator.ts`
- `AreaOperatorEmployee` - Datos de empleados del área
- `AreaOperatorRequest` - Solicitudes del área
- `AreaOperatorAsset` - Activos disponibles
- `AssignAssetPayload` - Payload para asignar activos
- `OnboardingProcess` - Procesos de onboarding
- `AreaOperatorDashboardData` - Datos del dashboard

### 2. Servicios API
**Archivo:** `lib/services/area-operator.ts`
Lista de funciones para conectar con el backend:
- `listAreaEmployees()` - Listar empleados
- `getAreaEmployee()` - Obtener empleado específico
- `listAreaRequests()` - Listar solicitudes
- `getAreaRequest()` - Obtener solicitud específica
- `assignActivos()` - Asignar activos
- `listAreaOnboarding()` - Listar procesos
- `getAreaOnboarding()` - Obtener proceso específico
- `updateAreaOnboarding()` - Actualizar estado
- `getEmployeeOnboarding()` - Obtener onboarding de empleado

### 3. Context y State Management
**Archivos:**
- `features/area-operator/module/use-area-operator-module-state.ts` - Hook de estado del módulo
- `features/area-operator/area-operator-module-provider.tsx` - Context provider
- `features/area-operator/area-operator-module-shell.tsx` - Shell del módulo

**Funcionalidades:**
- Carga automática de datos
- Validación de permisos
- Manejo de estados de carga
- Acciones para actualizar datos

### 4. Vistas/Componentes
**Archivos en `features/area-operator/views/`:**

#### Dashboard (Home)
- **Archivo:** `area-operator-home-view.tsx`
- Stats cards con enlaces rápidos
- Actividad reciente
- Acciones rápidas

#### Empleados
- **Archivo:** `area-operator-employees-view.tsx`
- Tabla de empleados con búsqueda
- Búsqueda por nombre, email o documento
- Enlaces a detalles de empleados

#### Solicitudes
- **Archivo:** `area-operator-requests-view.tsx`
- Tabla filtrable por estado
- Búsqueda de solicitudes
- Visualización de detalles

#### Asignación de Activos
- **Archivo:** `area-operator-assign-assets-view.tsx`
- Selector de empleado
- Múltiples activos seleccionables
- Confirmación y resumen
- Feedback de éxito/error

#### Seguimiento de Onboarding
- **Archivo:** `area-operator-onboarding-view.tsx`
- Tabla de procesos
- Estadísticas (registrados, en proceso, cerrados)
- Acciones de actualización de estado
- Filtro por estado

### 5. Rutas (App Router Next.js)
**Archivos en `app/area-operator/`:**
```
app/area-operator/
├── layout.tsx              → Layout del módulo
├── page.tsx                → Dashboard (home)
├── empleados/
│   └── page.tsx            → Vista de empleados
├── solicitudes/
│   └── page.tsx            → Vista de solicitudes
├── activos/
│   └── page.tsx            → Vista de asignación de activos
└── onboarding/
    └── page.tsx            → Vista de onboarding
```

## Rutas Disponibles

| Ruta | Descripción | Componente |
|------|-------------|-----------|
| `/area-operator` | Dashboard del operador | `AreaOperatorHomeView` |
| `/area-operator/empleados` | Gestión de empleados | `AreaOperatorEmployeesView` |
| `/area-operator/solicitudes` | Gestión de solicitudes | `AreaOperatorRequestsView` |
| `/area-operator/activos` | Asignación de activos | `AreaOperatorAssignAssetsView` |
| `/area-operator/onboarding` | Seguimiento de onboarding | `AreaOperatorOnboardingView` |

## Características Implementadas

✅ **Gestión de Empleados**
- Listado paginado
- Búsqueda por nombre, email o documento
- Enlaces a detalles

✅ **Gestión de Solicitudes**
- Filtro por estado (pendiente, en proceso, completada, rechazada)
- Búsqueda
- Estado visual con colores

✅ **Asignación de Activos**
- Selector de empleados
- Selección múltiple de activos
- Resumen antes de asignar
- Feedback en tiempo real

✅ **Seguimiento de Onboarding**
- Tabla de procesos
- Estadísticas en cards
- Transiciones de estado (registrado → en proceso → cerrado)
- Acciones rápidas para cambiar estado

✅ **Dashboard**
- KPI principales
- Acciones rápidas
- Actividad reciente
- Navegación intuitiva

## Autenticación y Permisos

- **Validación de permiso:** `ver_empleados_area`
- **Auth Header:** Basic Auth (usuario:contraseña)
- **Context:** Se valida automáticamente el acceso

## Características Técnicas

- **Framework:** Next.js 16 (App Router)
- **Lenguaje:** TypeScript
- **Estilos:** Tailwind CSS
- **Estado:** React Hooks + Context API
- **Componentes Reutilizables:**
  - `DataTable` - Tablas
  - `Panel` - Contenedor principal
  - `Field` - Inputs
  - `TableSearch` - Búsqueda
  - `TableFilterDropdown` - Filtros
  - `StatusRow` - Estados visuales
  - `PillBadge` - Badges

## Guía de Uso

### 1. Acceder al Dashboard
```
http://localhost:3000/area-operator
```
Requiere autenticación básica con usuario que tenga rol AREA_OPERATOR

### 2. Navegar a Empleados
```
http://localhost:3000/area-operator/empleados
- Ver todos los empleados del área
- Buscar por nombre, email o documento
- Hacer clic en "Ver detalles" para más información
```

### 3. Ver Solicitudes
```
http://localhost:3000/area-operator/solicitudes
- Filtrar por estado
- Buscar por código o descripción
```

### 4. Asignar Activos
```
http://localhost:3000/area-operator/activos
- Seleccionar empleado
- Marcar activos a asignar
- Confirmar asignación
```

### 5. Gestionar Onboarding
```
http://localhost:3000/area-operator/onboarding
- Ver todos los procesos
- Ver estadísticas
- Cambiar estado de procesos
```

## Integración con Backend

El módulo se conecta automáticamente con los endpoints del backend:
- `GET /api/operador-area/empleados`
- `GET /api/operador-area/solicitudes`
- `POST /api/operador-area/activos/asignar`
- `GET /api/operador-area/onboarding`
- `PUT /api/operador-area/onboarding/{id}`

## Configuración Necesaria

En el archivo `.env.local` o `.env` debe existir:
```
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
```

## Estado del Desarrollo

✅ **Completado:**
- Tipos TypeScript
- Servicios API
- Context y state management
- 5 vistas principales
- Rutas y layouts
- Integración con componentes UI existentes

## Próximas Mejoras (Opcional)

- [ ] Detalle de empleado individual con historial
- [ ] Modal de confirmación para operaciones críticas
- [ ] Exportación de datos a CSV
- [ ] Notificaciones en tiempo real
- [ ] Gráficos de estadísticas
- [ ] Búsqueda avanzada con filtros adicionales
