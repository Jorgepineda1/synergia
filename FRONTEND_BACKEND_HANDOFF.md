# Backend Onboarding Manager - Handoff Actualizado Para Frontend

## Estado Actual

Rama: `rrhh-module-employees`.

Validaciones recientes:

- `python -m compileall src`: OK
- `pytest -q`: `5 passed`
- FastAPI carga 93 rutas
- Alembic DB actual: `plantillas_sol_items (head)`
- El deep test usa rollback y no dejó datos temporales `Deep Test` en plantillas, solicitud_items, items ni activos.

## Modelo Core Actual

El flujo core quedó conectado así:

```text
cargos
  -> plantilla_onboarding
      -> plantilla_item
          -> items
              -> activos

empleados
  -> procesos_onboarding
      -> plantilla_onboarding
      -> solicitudes
          -> solicitud_items
              -> items
          -> activo_solicitud
              -> solicitud_items
              -> activos
      -> especificacion_tecnica

solicitudes
  -> historia_solicitudes
```

Separación conceptual:

```text
item = catálogo/necesidad asignable
activo = objeto físico existente
plantilla_item = configuración base por cargo
solicitud_item = item requerido dentro de una solicitud real
activo_solicitud = activo físico asignado a una solicitud/item
```

## Roles

Usar roles, no permisos inventados:

- `ROOT`
- `RRHH`
- `OPERADOR_AREA`
- `JEFE_INMEDIATO`

No usar rutas antiguas:

```text
/api/jefe-area
/api/operador-area
```

Regla de operador de área:

- Solo puede existir un usuario activo con rol `OPERADOR_AREA` por área.
- El área guarda ese operador en `areas.id_responsable`.
- Si se intenta crear o editar otro `OPERADOR_AREA` para un cargo de la misma área, el backend responde `409`.
- Mensaje esperado: `El area ya tiene un operador asignado`.

## Items

Base:

```text
/api/items
```

Endpoints:

```text
GET    /api/items/
GET    /api/items/{item_id}
POST   /api/items/
PUT    /api/items/{item_id}
DELETE /api/items/{item_id}
```

Roles:

```text
Lectura: ROOT, RRHH, OPERADOR_AREA, JEFE_INMEDIATO
Escritura: ROOT, RRHH, JEFE_INMEDIATO
```

Payload:

```json
{
  "nombre": "Laptop",
  "descripcion": "Computador portátil para colaborador",
  "tipo_item": "hardware",
  "requiere_serial": true,
  "area_id": 42,
  "activo": true
}
```

## Plantillas De Onboarding

Base:

```text
/api/plantillas-onboarding
```

Endpoints:

```text
GET    /api/plantillas-onboarding/
GET    /api/plantillas-onboarding/{plantilla_id}
POST   /api/plantillas-onboarding/
PUT    /api/plantillas-onboarding/{plantilla_id}
DELETE /api/plantillas-onboarding/{plantilla_id}
POST   /api/plantillas-onboarding/{plantilla_id}/items
PUT    /api/plantillas-onboarding/{plantilla_id}/items/{plantilla_item_id}
DELETE /api/plantillas-onboarding/{plantilla_id}/items/{plantilla_item_id}
```

Roles:

```text
ROOT
RRHH
JEFE_INMEDIATO
```

Payload de creación:

```json
{
  "cargo_id": 1,
  "version": 1,
  "vigente_desde": "2026-01-01",
  "vigente_hasta": null,
  "activa": true,
  "items": [
    {
      "item_id": 10,
      "sla_dias": 3,
      "requiere_validacion_jefe": false
    }
  ]
}
```

La plantilla activa por cargo es obligatoria para crear un onboarding. Si no existe, `POST /api/procesos-onboarding/` responde `409`.

## Decision De Flujo Para Plantillas E Items

El modelo ideal es que cada cargo tenga una `plantilla_onboarding` previamente configurada con sus `plantilla_item`.

Ejemplo:

```text
Cargo: Desarrollador Full Stack
Plantilla:
  - Computador portátil, tipo_item=hardware, área=TI
  - Licencia VPN, tipo_item=software, área=TI
  - Acceso Git, tipo_item=acceso_digital, área=TI
  - Puesto físico, tipo_item=puesto, área=Servicios Generales
  - Inducción corporativa, tipo_item=capacitacion, área=Talento Humano
```

Sin embargo, en este punto del proyecto alimentar toda la base de datos con plantillas completas para todos los cargos puede ser demorado y complejo. Por eso se propone un flujo progresivo:

1. RRHH crea el proceso de onboarding con los datos básicos del empleado.
2. Si el cargo todavía no tiene plantilla activa, el frontend debe permitir que el jefe inmediato seleccione los items necesarios para ese proceso.
3. Con esa selección, el sistema debería poder crear las solicitudes e items reales del proceso.
4. En la misma pantalla, el jefe debería tener la opción de guardar esa selección como plantilla para el cargo.
5. La próxima vez que se cree un onboarding para ese cargo, el sistema podrá reutilizar la plantilla y evitar cargar todo manualmente.

La idea funcional es que el jefe inmediato no solo llene especificaciones técnicas, sino que también pueda ayudar a construir la plantilla cuando esta todavía no existe.

Importante: la plantilla responde "qué se necesita para este cargo"; la especificación técnica responde "con qué características se necesita para esta persona".

Ejemplo:

```text
Plantilla / items:
  - Computador portátil
  - Licencia VPN
  - Acceso Git

Especificación técnica del proceso:
  - tipo_computador: Alto rendimiento
  - licencias_software: { "vpn": true, "git": true }
```

## Formularios Dinamicos Por Tipo De Item

El frontend no debería decidir los formularios por nombre de cargo. La regla debe depender de `item.tipo_item`.

Regla recomendada:

```text
hardware       -> mostrar campo tipo_computador
software       -> mostrar sección licencias_software
acceso_digital -> mostrar sección licencias_software/accesos digitales
uniforme       -> mostrar sección tallas_uniforme
dotacion       -> mostrar sección tallas_uniforme o dotación, según UI
puesto         -> no requiere especificación técnica
capacitacion   -> no requiere especificación técnica
documento      -> no requiere especificación técnica
acceso_fisico  -> no requiere licencias_software
```

Ejemplo para un cargo de TI:

```text
Items seleccionados:
  - Computador portátil, tipo_item=hardware
  - Licencia VPN, tipo_item=software
  - Acceso consola nube, tipo_item=acceso_digital
  - Puesto físico, tipo_item=puesto

Formulario visible:
  - Tipo de computador
  - Licencias / accesos digitales

Formulario no visible:
  - Tallas de uniforme
```

Ejemplo para Servicios Generales:

```text
Items seleccionados:
  - Uniforme operativo, tipo_item=uniforme
  - Elementos de protección, tipo_item=dotacion
  - Carnet institucional, tipo_item=acceso_fisico
  - Curso manipulación químicos, tipo_item=capacitacion

Formulario visible:
  - Tallas de uniforme / dotación

Formulario no visible:
  - Tipo de computador
  - Licencias de software
```

Esta regla evita hardcodear cargos en el frontend y permite que el sistema funcione aunque las plantillas se creen de forma gradual.

## Creacion Progresiva De Items Desde El Formulario

También aplica el mismo problema de carga inicial para el catálogo de `items`: en este punto puede ser difícil alimentar la base de datos con todos los items posibles de la empresa.

Por eso el frontend no debería depender de un selector cerrado que solo permita escoger items ya existentes. El flujo recomendado es:

1. El jefe inmediato busca items existentes en el catálogo.
2. Si el item existe, lo selecciona.
3. Si el item no existe, puede crearlo desde la misma pantalla.
4. El item nuevo queda guardado en el catálogo global `items`.
5. Después de creado, se agrega a la selección del proceso.
6. Esa selección puede guardarse como plantilla del cargo.

Importante: no permitir items completamente libres sin estructura. Todo item nuevo debe crearse con datos mínimos para que el backend pueda generar solicitudes correctamente.

Campos mínimos para crear un item:

```text
nombre
tipo_item
area_id
requiere_serial
descripcion opcional
```

Endpoint:

```text
POST /api/items/
```

Ejemplo para software:

```json
{
  "nombre": "Licencia Power BI",
  "descripcion": "Licencia para análisis de datos",
  "tipo_item": "software",
  "requiere_serial": false,
  "area_id": 16,
  "activo": true
}
```

Ejemplo para hardware:

```json
{
  "nombre": "Computador portátil alto rendimiento",
  "descripcion": "Equipo para desarrollo, analítica o cargos técnicos",
  "tipo_item": "hardware",
  "requiere_serial": true,
  "area_id": 16,
  "activo": true
}
```

Ejemplo para dotación:

```json
{
  "nombre": "Uniforme operativo",
  "descripcion": "Dotación para personal operativo o de servicios generales",
  "tipo_item": "uniforme",
  "requiere_serial": false,
  "area_id": 2,
  "activo": true
}
```

Ejemplo de UI esperada:

```text
Items para este onboarding

Buscar item:
[ Computador... ]

Resultados:
[x] Computador portátil
[ ] Computador portátil alto rendimiento

No encuentro el item:
[ Crear nuevo item ]

Crear nuevo item:
Nombre: Licencia Power BI
Tipo: software
Área responsable: TI
Requiere serial: No
Descripción: Licencia para análisis de datos
```

Después de crear el item, el frontend debe incluirlo en la selección del onboarding o de la plantilla.

Ejemplo de selección final:

```text
Cargo: Analista de Estudios Económicos

Items seleccionados:
  - Computador portátil alto rendimiento, tipo_item=hardware
  - Licencia Power BI, tipo_item=software
  - Acceso core financiero, tipo_item=acceso_digital
  - Puesto físico, tipo_item=puesto
```

Formularios técnicos que se disparan por esa selección:

```text
hardware       -> tipo_computador
software       -> licencias_software
acceso_digital -> licencias_software/accesos digitales
puesto         -> sin formulario técnico adicional
```

Este enfoque permite que el catálogo de items y las plantillas crezcan de forma progresiva con el uso real del sistema.

## Crear Onboarding

Endpoint:

```text
POST /api/procesos-onboarding/
```

Efecto:

- crea empleado
- busca plantilla activa del cargo para `fecha_ingreso`
- crea proceso onboarding con `plantilla_id`
- agrupa `plantilla_item` por `item.area_id`
- crea una solicitud por área
- crea un `solicitud_item` por cada item requerido

Payload:

```json
{
  "nombre": "Nombre Colaborador",
  "tipo_documento": "Cédula de Ciudadanía",
  "numero_documento": "123456789",
  "email": "colaborador@example.com",
  "cargo_id": 1,
  "area_id": 1,
  "jefe_id": 10,
  "fecha_ingreso": "2026-05-15"
}
```

## Solicitudes

Base:

```text
/api/solicitudes
```

Endpoints:

```text
GET   /api/solicitudes/area
GET   /api/solicitudes/proceso/{proceso_id}
GET   /api/solicitudes/area/{solicitud_id}
PATCH /api/solicitudes/area/{solicitud_id}/estado
GET   /api/solicitudes/area/{solicitud_id}/historial
GET   /api/solicitudes/area/{solicitud_id}/items
GET   /api/solicitudes/items/{solicitud_item_id}
PATCH /api/solicitudes/items/{solicitud_item_id}/estado
```

Estados principales:

```text
pendiente
en_proceso
entregado
```

Payload para cambiar un solicitud_item:

```json
{
  "estado": "en_proceso",
  "observaciones": "Se inició la gestión"
}
```

Los cambios de `solicitud_item` registran historial en `historia_solicitudes`.

## Activos

`activos` representa objetos físicos existentes. `items` describe la categoría o necesidad.

Endpoint de asignación:

```text
POST /api/activos/asignar
```

Payload:

```json
{
  "empleado_id": 123,
  "solicitud_item_id": 55,
  "activos_ids": [1, 2]
}
```

Validaciones:

- el empleado debe pertenecer al área del operador
- debe existir onboarding activo
- debe existir solicitud del área
- los activos deben estar disponibles
- si el activo tiene `item_id`, debe corresponder al `solicitud_item.item_id`
- se crea `activo_solicitud` con `solicitud_item_id`

## Jefe Inmediato

Endpoints relevantes:

```text
GET   /api/procesos-onboarding/equipo
GET   /api/procesos-onboarding/equipo/{proceso_id}
PATCH /api/procesos-onboarding/equipo/{proceso_id}/estado
PUT   /api/especificaciones-tecnicas/onboarding/{proceso_id}
```

## Migraciones Relevantes

```text
jefe_area_specs_init
sol_onboarding_core_align
items_catalog_core
plantillas_sol_items
```

DB actual:

```text
plantillas_sol_items (head)
```

## Testing

Tests:

```text
tests/test_app_structure.py
tests/test_onboarding_integration.py
```

El deep test cubre:

- creación de item
- creación de plantilla onboarding
- plantilla_item
- creación de onboarding con plantilla activa
- generación automática de solicitudes
- generación de solicitud_items
- consulta de solicitudes por área/proceso
- cambio de estado de solicitud_item
- historial
- asignación de activos físicos a solicitud_item
- especificación técnica
- seguimiento por jefe inmediato

Resultado:

```text
5 passed
```

## Pendientes

No implementado aún:

- actas PDF
- puestos físicos
- notificaciones externas
- recomendaciones IA
- histórico separado de onboarding completados

Warning conocido:

- Hay usos de `datetime.utcnow()` en algunos servicios. No rompe, pero debería migrarse luego a fechas timezone-aware.
