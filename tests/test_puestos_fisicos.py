from collections.abc import Iterator
from datetime import date
from uuid import uuid4

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import select
from sqlalchemy.orm import Session

from src.main import app
from src.models.activo import Activo
from src.models.activo_solicitud import ActivoSolicitud
from src.models.area import Area
from src.models.cargos import Cargo
from src.models.gerencia import Gerencia
from src.models.item import Item
from src.models.permiso import Permiso
from src.models.plantilla_item import PlantillaItem
from src.models.plantilla_onboarding import PlantillaOnboarding
from src.models.role import Role
from src.models.solicitud import Solicitud
from src.models.user import User
from src.services.puesto_fisico_serial import build_puesto_serial
from src.services.puesto_fisico_service import ensure_puesto_catalog
from src.settings.database import SessionLocal, engine, get_db
import bcrypt

PASSWORD = "Test12345"


@pytest.fixture()
def db_session() -> Iterator[Session]:
    connection = engine.connect()
    transaction = connection.begin()
    session = SessionLocal(bind=connection, join_transaction_mode="create_savepoint")

    try:
        yield session
    finally:
        session.close()
        transaction.rollback()
        connection.close()


@pytest.fixture()
def client(db_session: Session) -> Iterator[TestClient]:
    def override_get_db() -> Iterator[Session]:
        yield db_session

    app.dependency_overrides[get_db] = override_get_db
    try:
        with TestClient(app) as test_client:
            yield test_client
    finally:
        app.dependency_overrides.clear()


def test_puesto_fisico_flow_sg_operator_and_rrhh(
    client: TestClient,
    db_session: Session,
) -> None:
    fixture = _create_puesto_fixture(db_session)
    proceso = _create_onboarding_proceso(client, fixture)
    fixture.update(proceso)

    plano = client.get("/api/puestos-fisicos/plano?sede=1&piso=1", auth=fixture["sg_operador_auth"])
    assert plano.status_code == 200, plano.text
    body = plano.json()
    assert body["piso"] == 1
    assert len(body["secciones"]) == 4
    total_puestos = sum(len(section["puestos"]) for section in body["secciones"])
    assert total_puestos == 8

    forbidden = client.get("/api/puestos-fisicos/plano?sede=1&piso=1", auth=fixture["ti_operador_auth"])
    assert forbidden.status_code == 403

    colaboradores = client.get(
        "/api/puestos-fisicos/colaboradores",
        auth=fixture["sg_operador_auth"],
    )
    assert colaboradores.status_code == 200, colaboradores.text
    assert any(row["empleado_id"] == fixture["empleado_id"] for row in colaboradores.json())

    assign = client.post(
        "/api/puestos-fisicos/asignar",
        json={
            "empleado_id": fixture["empleado_id"],
            "activo_id": fixture["activo_puesto_id"],
        },
        auth=fixture["rrhh_auth"],
    )
    assert assign.status_code == 200, assign.text
    assert assign.json()["serial"] == build_puesto_serial(1, 1, 1, 1)

    plano_after = client.get("/api/puestos-fisicos/plano?sede=1&piso=1", auth=fixture["rrhh_auth"])
    assert plano_after.status_code == 200, plano_after.text
    first_cell = plano_after.json()["secciones"][0]["puestos"][0]
    assert first_cell["disponible"] is False
    assert first_cell["ocupante_empleado_id"] == fixture["empleado_id"]

    link = db_session.scalar(
        select(ActivoSolicitud)
        .join(Activo, Activo.id == ActivoSolicitud.activo_id)
        .where(
            ActivoSolicitud.solicitud_id == fixture["sg_solicitud_id"],
            Activo.id == fixture["activo_puesto_id"],
            ActivoSolicitud.estado == "entregado",
        )
    )
    assert link is not None
    assert db_session.get(Activo, fixture["activo_puesto_id"]).estado == "asignado"


def test_puesto_reassignment_releases_previous_seat(
    client: TestClient,
    db_session: Session,
) -> None:
    fixture = _create_puesto_fixture(db_session)
    fixture.update(_create_onboarding_proceso(client, fixture))

    first = client.post(
        "/api/puestos-fisicos/asignar",
        json={
            "empleado_id": fixture["empleado_id"],
            "activo_id": fixture["activo_puesto_id"],
        },
        auth=fixture["rrhh_auth"],
    )
    assert first.status_code == 200, first.text

    second = client.post(
        "/api/puestos-fisicos/asignar",
        json={
            "empleado_id": fixture["empleado_id"],
            "activo_id": fixture["activo_puesto_alt_id"],
        },
        auth=fixture["rrhh_auth"],
    )
    assert second.status_code == 200, second.text
    assert second.json()["serial"] == build_puesto_serial(1, 1, 1, 2)

    previous = db_session.get(Activo, fixture["activo_puesto_id"])
    assert previous is not None
    assert previous.estado == "disponible"


def _create_onboarding_proceso(client: TestClient, fixture: dict) -> dict:
    created = client.post(
        "/api/procesos-onboarding/",
        json={
            "nombre": "Colaborador Puesto Test",
            "tipo_documento": "Cédula de Ciudadanía",
            "numero_documento": fixture["documento"],
            "email": fixture["empleado_email"],
            "cargo_id": fixture["cargo_id"],
            "area_id": fixture["area_ti_id"],
            "fecha_ingreso": "2026-05-15",
        },
        auth=fixture["rrhh_auth"],
    )
    assert created.status_code == 201, created.text
    proceso_id = created.json()["id"]
    empleado_id = created.json()["empleado"]["id"]

    area_sg = fixture["area_sg"]
    ensure_puesto_catalog(fixture["db"], area_sg)
    activos = list(
        fixture["db"].scalars(
            select(Activo)
            .where(Activo.item_id == fixture["puesto_item_id"])
            .order_by(Activo.serial.asc())
        ).all()
    )
    assert len(activos) >= 2

    solicitud = fixture["db"].scalar(
        select(Solicitud).where(
            Solicitud.onboarding_id == proceso_id,
            Solicitud.area_id == area_sg.id,
        )
    )
    assert solicitud is not None
    fixture["db"].commit()

    return {
        "empleado_id": empleado_id,
        "sg_solicitud_id": solicitud.id,
        "activo_puesto_id": activos[0].id,
        "activo_puesto_alt_id": activos[1].id,
    }


def _create_puesto_fixture(db: Session) -> dict:
    suffix = uuid4().hex[:10]
    roles = {
        role.name: role
        for role in db.scalars(
            select(Role).where(Role.name.in_(["RRHH", "OPERADOR_AREA"]))
        )
    }
    assert "RRHH" in roles and "OPERADOR_AREA" in roles

    _ensure_rrhh_puesto_permissions(db, roles["RRHH"])

    gerencia = Gerencia(name=f"Puesto Gerencia {suffix}", description="Gerencia de prueba")
    db.add(gerencia)
    db.flush()

    area_ti = Area(name=f"TI Puesto Test {suffix}", id_gerencia=gerencia.id)
    area_sg = Area(name=f"Servicios Generales {suffix}", id_gerencia=gerencia.id)
    db.add_all([area_ti, area_sg])
    db.flush()

    cargo = Cargo(
        name=f"Analista Puesto {suffix}",
        description="Cargo de prueba",
        area_id=area_ti.id,
        es_operado=True,
    )
    db.add(cargo)
    db.flush()

    puesto_item = Item(
        nombre="Puesto físico",
        descripcion="Espacio de trabajo",
        tipo_item="puesto",
        area_id=area_sg.id,
        activo=True,
    )
    db.add(puesto_item)
    db.flush()

    plantilla = PlantillaOnboarding(
        cargo_id=cargo.id,
        version=1,
        vigente_desde=date(2026, 1, 1),
        activa=True,
    )
    db.add(plantilla)
    db.flush()
    db.add(
        PlantillaItem(
            plantilla_id=plantilla.id,
            item_id=puesto_item.id,
            cantidad_solicitada=1,
            sla_dias=5,
            requiere_validacion_jefe=False,
        )
    )
    db.flush()

    rrhh_user = _create_test_user(
        suffix=suffix,
        username=f"rrhh_puesto_{suffix}",
        email=f"rrhh-puesto-{suffix}@example.com",
        full_name="RRHH Puesto Test",
        role_id=roles["RRHH"].id,
        password_hash=_password_hash(),
    )
    sg_operador = _create_test_user(
        suffix=suffix,
        username=f"sg_op_{suffix}",
        email=f"sg-op-{suffix}@example.com",
        full_name="SG Operador Test",
        role_id=roles["OPERADOR_AREA"].id,
        area_id=area_sg.id,
        password_hash=_password_hash(),
    )
    ti_operador = _create_test_user(
        suffix=suffix,
        username=f"ti_op_{suffix}",
        email=f"ti-op-{suffix}@example.com",
        full_name="TI Operador Test",
        role_id=roles["OPERADOR_AREA"].id,
        area_id=area_ti.id,
        password_hash=_password_hash(),
    )
    db.add_all([rrhh_user, sg_operador, ti_operador])
    db.commit()

    return {
        "db": db,
        "suffix": suffix,
        "documento": f"PST-{suffix}",
        "empleado_email": f"puesto-{suffix}@example.com",
        "cargo_id": cargo.id,
        "area_ti_id": area_ti.id,
        "area_sg": area_sg,
        "puesto_item_id": puesto_item.id,
        "rrhh_auth": (rrhh_user.username, PASSWORD),
        "sg_operador_auth": (sg_operador.username, PASSWORD),
        "ti_operador_auth": (ti_operador.username, PASSWORD),
    }


_PASSWORD_HASH: str | None = None


def _password_hash() -> str:
    global _PASSWORD_HASH
    if _PASSWORD_HASH is None:
        _PASSWORD_HASH = bcrypt.hashpw(
            PASSWORD.encode("utf-8"),
            bcrypt.gensalt(),
        ).decode("utf-8")
    return _PASSWORD_HASH


def _create_test_user(
    *,
    suffix: str,
    username: str,
    email: str,
    full_name: str,
    role_id: int,
    password_hash: str,
    area_id: int | None = None,
) -> User:
    return User(
        username=username,
        email=email,
        full_name=f"{full_name} {suffix}",
        hashed_password=password_hash,
        role_id=role_id,
        area_id=area_id,
    )


def _ensure_rrhh_puesto_permissions(db: Session, rrhh_role: Role) -> None:
    for name, description in (
        ("puestos.read", "Ver puestos"),
        ("puestos.assign", "Asignar puestos"),
    ):
        permiso = db.scalar(select(Permiso).where(Permiso.name == name))
        if permiso is None:
            permiso = Permiso(name=name, description=description, state=True)
            db.add(permiso)
            db.flush()
        if permiso not in rrhh_role.permisos:
            rrhh_role.permisos.append(permiso)
    db.flush()
