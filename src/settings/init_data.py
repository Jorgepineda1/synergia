from sqlalchemy import select
from sqlalchemy.orm import Session

from src.models.role import Role
from src.models.user import User
from src.settings.config import settings
from src.settings.security import hash_password
from src.models.permiso import Permiso
from src.models.cargos import Cargo
from src.models.area import Area
from src.models.gerencia import Gerencia

DEFAULT_ROLES = [
    ("ROOT", "Acceso total al sistema"),
    ("RRHH_ADMIN", "Administrador de recursos humanos"),
    ("AREA_OPERATOR", "Operador de área"),
    ("TEAM_LEAD", "Jefe inmediato"),
]

DEFAULT_PERMISOS = [
    ("manage_users", "Permiso para gestionar usuarios"),
    ("manage_roles", "Permiso para gestionar roles"),
    ("manage_cargos", "Permiso para gestionar cargos"),
    ("manage_areas", "Permiso para gestionar áreas"),
    ("manage_gerencias", "Permiso para gestionar gerencias"),
    ("view_reports", "Permiso para ver reportes"),
    ("edit_onboarding_processes", "Permiso para editar procesos de onboarding"),
    ("assign_tasks", "Permiso para asignar tareas"),
    ("view_sensitive_data", "Permiso para ver datos sensibles")
]

DEFAULT_CARGOS = [
    ("Analista de RRHH", "Responsable de gestionar el proceso de onboarding"),
    ("Gerente de RRHH", "Responsable de supervisar el proceso de onboarding"),
    ("Jefe de Área", "Responsable de coordinar el proceso de onboarding en su área"),
    ("Líder de Equipo", "Responsable de coordinar el proceso de onboarding en su equipo")
]

DEFAULT_AREA = "Recursos Humanos"

DEFAULT_GERENCIA = "Gerencia General"


def seed_initial_data(db: Session) -> None:
    existing_gerencias = {gerencia.name for gerencia in db.scalars(select(Gerencia)).all()}
    if DEFAULT_GERENCIA not in existing_gerencias:
        gerencia = Gerencia(name=DEFAULT_GERENCIA)
        db.add(gerencia)
        db.commit()
    
    default_gerencia = db.scalar(select(Gerencia).where(Gerencia.name == DEFAULT_GERENCIA))
    
    existing_areas = {area.name for area in db.scalars(select(Area)).all()}
    if DEFAULT_AREA not in existing_areas:
        area = Area(name=DEFAULT_AREA, id_responsable=None, gerencia=default_gerencia)
        db.add(area)
        db.commit()
        
    default_area = db.scalar(select(Area).where(Area.name == DEFAULT_AREA))
    
    existing_roles = {role.name for role in db.scalars(select(Role)).all()}
    for role_name, description in DEFAULT_ROLES:
        if role_name not in existing_roles:
            db.add(Role(name=role_name, description=description))
    db.commit()
    
    existing_permisos = {permiso.name for permiso in db.scalars(select(Permiso)).all()}
    for permiso_name, description in DEFAULT_PERMISOS:
        if permiso_name not in existing_permisos:
            db.add(Permiso(name=permiso_name, description=description))
    db.commit()
    
    existing_cargos = {cargo.name for cargo in db.scalars(select(Cargo)).all()}
    for cargo_nombre, cargo_descripcion in DEFAULT_CARGOS:
        if cargo_nombre not in existing_cargos:
            db.add(Cargo(name=cargo_nombre, description=cargo_descripcion, area=default_area))
    db.commit()

    admin_user = db.scalar(
        select(User).where(User.username == settings.seed_admin_username)
    )
    if admin_user:
        return

    root_role = db.scalar(select(Role).where(Role.name == "ROOT"))
    cargo = db.scalar(select(Cargo).where(Cargo.name == "Gerente de RRHH"))

    admin = User(
        username=settings.seed_admin_username,
        email=settings.seed_admin_email,
        hashed_password=hash_password(settings.seed_admin_password),
        full_name="Administrador Inicial",
        is_active=True,
        role=root_role,
        cargo=cargo
    )

    db.add(admin)
    db.commit()

    if default_area and default_area.id_responsable is None:
        default_area.id_responsable = admin.id
        db.commit()
