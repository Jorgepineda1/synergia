from sqlalchemy import select
from sqlalchemy.orm import Session

from src.models.role import Role
from src.models.user import User
from src.settings.config import settings
from src.settings.security import hash_password


DEFAULT_ROLES = [
    ("ROOT", "Acceso total al sistema"),
    ("RRHH_ADMIN", "Administrador de recursos humanos"),
    ("AREA_OPERATOR", "Operador de área"),
    ("TEAM_LEAD", "Jefe inmediato"),
]


def seed_initial_data(db: Session) -> None:
    existing_roles = {role.name for role in db.scalars(select(Role)).all()}
    for role_name, description in DEFAULT_ROLES:
        if role_name not in existing_roles:
            db.add(Role(name=role_name, description=description))
    db.commit()

    admin_user = db.scalar(select(User).where(User.username == settings.seed_admin_username))
    if admin_user:
        return

    root_role = db.scalar(select(Role).where(Role.name == "ROOT"))
    admin = User(
        username=settings.seed_admin_username,
        email=settings.seed_admin_email,
        hashed_password=hash_password(settings.seed_admin_password),
        full_name="Administrador Inicial",
        is_active=True,
    )
    if root_role:
        admin.roles.append(root_role)

    db.add(admin)
    db.commit()
