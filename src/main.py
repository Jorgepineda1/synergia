

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi_pagination import add_pagination
from src.routes.activos import router as activos_router
from src.routes.areas import router as areas_router
from src.routes.auth import router as auth_router
from src.routes.cargos import router as cargos_router
from src.routes.empleados import router as empleados_router
from src.routes.especificaciones_tecnicas import router as especificaciones_tecnicas_router
from src.routes.gerencias import router as gerencias_router
from src.routes.health import router as health_router
from src.routes.items import router as items_router
from src.routes.permisos import router as permisos_router
from src.routes.plantillas_onboarding import router as plantillas_onboarding_router
from src.routes.procesos_onboarding import router as procesos_onboarding_router
from src.routes.puestos_fisicos import router as puestos_fisicos_router
from src.routes.roles import router as roles_router
from src.routes.solicitudes import router as solicitudes_router
from src.routes.users import router as users_router
from src.settings.config import settings
from src.settings.database import engine
from src.settings.schema_compat import ensure_auth_email_schema, ensure_puestos_permissions_for_rrhh

app = FastAPI(
    title=settings.app_name,
    version="0.1.0"
)

allowed_origins = [
    origin.strip()
    for origin in settings.cors_allow_origins.split(",")
    if origin.strip()
]

if allowed_origins:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=allowed_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

app.include_router(health_router, prefix="/api")
app.include_router(auth_router, prefix="/api/auth", tags=["auth"])
app.include_router(roles_router, prefix="/api/roles", tags=["roles"])
app.include_router(users_router, prefix="/api/users", tags=["users"])
app.include_router(permisos_router, prefix="/api/permissions", tags=["permissions"])
app.include_router(gerencias_router, prefix="/api/gerencias", tags=["gerencias"])
app.include_router(areas_router, prefix="/api/areas", tags=["areas"])
app.include_router(cargos_router, prefix="/api/cargos", tags=["cargos"])
app.include_router(empleados_router, prefix="/api/empleados", tags=["empleados"])
app.include_router(procesos_onboarding_router, prefix="/api/procesos-onboarding", tags=["procesos_onboarding"])
app.include_router(solicitudes_router, prefix="/api/solicitudes", tags=["solicitudes"])
app.include_router(activos_router, prefix="/api/activos", tags=["activos"])
app.include_router(
    puestos_fisicos_router,
    prefix="/api/puestos-fisicos",
    tags=["puestos_fisicos"],
)
app.include_router(items_router, prefix="/api/items", tags=["items"])
app.include_router(
    plantillas_onboarding_router,
    prefix="/api/plantillas-onboarding",
    tags=["plantillas_onboarding"],
)
app.include_router(
    especificaciones_tecnicas_router,
    prefix="/api/especificaciones-tecnicas",
    tags=["especificaciones_tecnicas"],
)

add_pagination(app)


@app.on_event("startup")
def _ensure_database_auth_schema() -> None:
    try:
        ensure_auth_email_schema(engine)
        ensure_puestos_permissions_for_rrhh(engine)
    except Exception as exc:
        print(f"[startup] No se pudo verificar esquema de auth/email: {exc}")
