# Alembic Quick Guide

## ¿Qué es Alembic?
Alembic versiona cambios de esquema de base de datos para proyectos con SQLAlchemy.

- `models` definen el estado deseado.
- `migraciones` aplican cambios paso a paso.
- `alembic_version` guarda qué revisión tiene cada base.

## Flujo básico
1. Cambia modelos en `src/models/`.
2. Crea migración.
3. Revisa el archivo generado.
4. Aplica migración.
5. Haz commit de código + migración.

## Comandos clave

Aplicar todo lo pendiente:
```bash
alembic upgrade head
```

Crear migración autogenerada:
```bash
alembic revision --autogenerate -m "descripcion_del_cambio"
```

Crear migración manual:
```bash
alembic revision -m "descripcion_del_cambio"
```

Ver versión actual aplicada:
```bash
alembic current
```

Ver historial:
```bash
alembic history
```

Revertir último cambio:
```bash
alembic downgrade -1
```

Marcar versión sin ejecutar SQL (solo sincroniza estado):
```bash
alembic stamp head
```

## `upgrade` vs `stamp`
- `upgrade head`: ejecuta cambios reales en la DB.
- `stamp head`: no modifica tablas, solo marca la revisión.

Usa `stamp` si la base ya tenía el esquema creado fuera de Alembic.

## Buenas prácticas
- Revisa siempre migraciones autogeneradas.
- Mantén migraciones pequeñas y claras.
- No edites migraciones ya aplicadas en otros entornos.
- Para corregir algo, crea una nueva migración.
