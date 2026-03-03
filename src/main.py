from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi_pagination import add_pagination

from src.routes.areas import router as areas_router
from src.routes.auth import router as auth_router
from src.routes.cargos import router as cargos_router
from src.routes.gerencias import router as gerencias_router
from src.routes.health import router as health_router
from src.routes.permisos import router as permisos_router
from src.routes.roles import router as roles_router
from src.routes.users import router as users_router
from src.settings.config import settings
from src.settings.database import SessionLocal
from src.settings.init_data import seed_initial_data


@asynccontextmanager
async def lifespan(_: FastAPI):
    db = SessionLocal()
    try:
        seed_initial_data(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title=settings.app_name,
    version="0.1.0",
    lifespan=lifespan,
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

add_pagination(app)
