from collections.abc import Iterator
from datetime import date
from uuid import uuid4

import pytest
from fastapi import HTTPException
from fastapi.testclient import TestClient
from sqlalchemy import select
from sqlalchemy.orm import Session

from src.main import app
from src.models.activo import Activo
from src.models.area import Area
from src.models.cargos import Cargo
from src.models.empleado import Empleado
from src.models.gerencia import Gerencia
from src.models.item import Item
from src.models.proceso_onboarding import ProcesoOnboarding
from src.models.role import Role
from src.models.user import User
from src.services.solicitud_codigo import build_onboarding_solicitud_codigo
from src.services.user_service import create_user as create_user_service
from src.settings.database import SessionLocal, engine, get_db
from src.settings.security import hash_password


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


def test_onboarding_flow_by_resource_routes(client: TestClient, db_session: Session) -> None:
    fixture = _create_onboarding_fixture(db_session)

    plantilla_response = client.post(
        "/api/plantillas-onboarding/",
        json={
            "cargo_id": fixture["cargo_id"],
            "version": 1,
            "vigente_desde": "2026-01-01",
            "activa": True,
            "items": [
                {
                    "item_id": fixture["item_id"],
                    "sla_dias": 3,
                    "requiere_validacion_jefe": False,
                }
            ],
        },
        auth=fixture["rrhh_auth"],
    )
    assert plantilla_response.status_code == 201, plantilla_response.text
    assert plantilla_response.json()["items"][0]["item_id"] == fixture["item_id"]
    assert plantilla_response.json()["items"][0]["cantidad_solicitada"] == 1

    created = client.post(
        "/api/procesos-onboarding/",
        json={
            "nombre": "Colaborador Deep Test",
            "tipo_documento": "Cédula de Ciudadanía",
            "numero_documento": fixture["documento"],
            "email": fixture["empleado_email"],
            "cargo_id": fixture["cargo_id"],
            "area_id": fixture["area_id"],
            "jefe_id": fixture["jefe_empleado_id"],
            "fecha_ingreso": "2026-05-15",
        },
        auth=fixture["rrhh_auth"],
    )
    assert created.status_code == 201, created.text

    created_body = created.json()
    proceso_id = created_body["id"]
    empleado_id = created_body["empleado"]["id"]
    assert created_body["plantilla_id"] == plantilla_response.json()["id"]
    assert created_body["estado"] == "registrado"
    assert created_body["empleado"]["jefe"]["id"] == fixture["jefe_empleado_id"]
    area = db_session.get(Area, fixture["area_id"])
    expected_codigo = build_onboarding_solicitud_codigo(area.name, "Colaborador Deep Test")
    assert created_body["codigo_proceso"] == expected_codigo
    assert str(proceso_id) not in created_body["codigo_proceso"]

    _attach_user_to_created_employee(db_session, empleado_id, fixture["target_user"])

    items = client.get(
        f"/api/items/?area_id={fixture['area_id']}",
        auth=fixture["operador_auth"],
    )
    assert items.status_code == 200, items.text
    assert _page_contains_id(items.json(), fixture["item_id"])

    item_detail = client.get(f"/api/items/{fixture['item_id']}", auth=fixture["rrhh_auth"])
    assert item_detail.status_code == 200, item_detail.text
    assert item_detail.json()["id"] == fixture["item_id"]
    assert item_detail.json()["requiere_serial"] is True

    jefe_item = client.post(
        "/api/items/",
        json={
            "nombre": f"Licencia jefe {fixture['suffix']}",
            "descripcion": "Item creado por jefe inmediato para plantilla progresiva",
            "tipo_item": "software",
            "requiere_serial": False,
            "area_id": fixture["area_id"],
            "activo": True,
        },
        auth=fixture["jefe_auth"],
    )
    assert jefe_item.status_code == 201, jefe_item.text
    extra_item_id = jefe_item.json()["id"]

    jefe_plantilla = client.post(
        "/api/plantillas-onboarding/",
        json={
            "cargo_id": fixture["cargo_id"],
            "version": 99,
            "vigente_desde": "2026-01-01",
            "activa": False,
            "items": [
                {
                    "item_id": extra_item_id,
                    "cantidad_solicitada": 2,
                    "sla_dias": 2,
                    "requiere_validacion_jefe": True,
                }
            ],
        },
        auth=fixture["jefe_auth"],
    )
    assert jefe_plantilla.status_code == 201, jefe_plantilla.text
    assert jefe_plantilla.json()["items"][0]["item_id"] == extra_item_id
    assert jefe_plantilla.json()["items"][0]["cantidad_solicitada"] == 2

    solicitudes_proceso = client.get(
        f"/api/solicitudes/proceso/{proceso_id}",
        auth=fixture["rrhh_auth"],
    )
    assert solicitudes_proceso.status_code == 200, solicitudes_proceso.text
    assert solicitudes_proceso.json()["total"] >= 1

    area_list = client.get("/api/procesos-onboarding/area", auth=fixture["operador_auth"])
    assert area_list.status_code == 200, area_list.text
    assert _page_contains_id(area_list.json(), proceso_id)

    area_detail = client.get(
        f"/api/procesos-onboarding/area/{proceso_id}",
        auth=fixture["operador_auth"],
    )
    assert area_detail.status_code == 200, area_detail.text
    assert area_detail.json()["id"] == proceso_id

    active_by_employee = client.get(
        f"/api/procesos-onboarding/empleados/{empleado_id}/activo",
        auth=fixture["operador_auth"],
    )
    assert active_by_employee.status_code == 200, active_by_employee.text
    assert active_by_employee.json()["id"] == proceso_id

    area_update = client.put(
        f"/api/procesos-onboarding/area/{proceso_id}",
        json={"estado": "en_proceso"},
        auth=fixture["operador_auth"],
    )
    assert area_update.status_code == 200, area_update.text
    assert area_update.json()["estado"] == "en_proceso"

    equipo_list = client.get("/api/procesos-onboarding/equipo", auth=fixture["jefe_auth"])
    assert equipo_list.status_code == 200, equipo_list.text
    assert _page_contains_id(equipo_list.json(), proceso_id)

    equipo_detail = client.get(
        f"/api/procesos-onboarding/equipo/{proceso_id}",
        auth=fixture["jefe_auth"],
    )
    assert equipo_detail.status_code == 200, equipo_detail.text
    assert equipo_detail.json()["id"] == proceso_id
    assert len(equipo_detail.json()["pasos_seguimiento"]) == 3

    spec_response = client.put(
        f"/api/especificaciones-tecnicas/onboarding/{proceso_id}",
        json={
            "tipo_computador": "Laptop",
            "licencias_software": {"office": True, "vpn": True},
            "tallas_uniforme": {"camisa": "M"},
            "observaciones": "Deep test",
        },
        auth=fixture["jefe_auth"],
    )
    assert spec_response.status_code == 200, spec_response.text
    assert spec_response.json()["tipo_computador"] == "Laptop"
    assert spec_response.json()["usuario_jefe_id"] == fixture["jefe_user_id"]

    solicitudes = client.get("/api/solicitudes/area", auth=fixture["operador_auth"])
    assert solicitudes.status_code == 200, solicitudes.text
    solicitud_id = solicitudes.json()["items"][0]["id"]
    assert solicitudes.json()["items"][0]["onboarding_id"] == proceso_id
    area = db_session.get(Area, fixture["area_id"])
    expected_codigo = build_onboarding_solicitud_codigo(area.name, "Colaborador Deep Test")
    assert solicitudes.json()["items"][0]["codigo"] == expected_codigo
    assert solicitudes.json()["items"][0]["empleado_nombre"] == "Colaborador Deep Test"
    assert str(proceso_id) not in solicitudes.json()["items"][0]["codigo"]

    solicitud_detail = client.get(
        f"/api/solicitudes/area/{solicitud_id}",
        auth=fixture["operador_auth"],
    )
    assert solicitud_detail.status_code == 200, solicitud_detail.text
    assert solicitud_detail.json()["id"] == solicitud_id
    assert solicitud_detail.json()["codigo"] == expected_codigo

    solicitud_items = client.get(
        f"/api/solicitudes/area/{solicitud_id}/items",
        auth=fixture["operador_auth"],
    )
    assert solicitud_items.status_code == 200, solicitud_items.text
    solicitud_item_id = solicitud_items.json()[0]["id"]
    assert solicitud_items.json()[0]["item_id"] == fixture["item_id"]
    assert solicitud_items.json()[0]["cantidad_solicitada"] == 1

    extra_solicitud_item = client.post(
        f"/api/solicitudes/area/{solicitud_id}/items",
        json={
            "item_id": extra_item_id,
            "cantidad_solicitada": 2,
            "requiere_validacion_jefe": True,
            "observaciones": "Solicitud adicional deep test",
        },
        auth=fixture["operador_auth"],
    )
    assert extra_solicitud_item.status_code == 201, extra_solicitud_item.text
    extra_solicitud_item_id = extra_solicitud_item.json()["id"]
    assert extra_solicitud_item.json()["cantidad_solicitada"] == 2

    extra_solicitud_item_update = client.put(
        f"/api/solicitudes/items/{extra_solicitud_item_id}",
        json={"cantidad_solicitada": 3, "observaciones": "Cantidad ajustada"},
        auth=fixture["operador_auth"],
    )
    assert extra_solicitud_item_update.status_code == 200, extra_solicitud_item_update.text
    assert extra_solicitud_item_update.json()["cantidad_solicitada"] == 3

    extra_solicitud_item_delete = client.delete(
        f"/api/solicitudes/items/{extra_solicitud_item_id}",
        auth=fixture["operador_auth"],
    )
    assert extra_solicitud_item_delete.status_code == 204, extra_solicitud_item_delete.text

    estado_response = client.patch(
        f"/api/solicitudes/items/{solicitud_item_id}/estado",
        json={"estado": "en_proceso", "observaciones": "Deep test update"},
        auth=fixture["operador_auth"],
    )
    assert estado_response.status_code == 200, estado_response.text
    assert estado_response.json()["estado"] == "en_proceso"

    historial = client.get(
        f"/api/solicitudes/area/{solicitud_id}/historial",
        auth=fixture["operador_auth"],
    )
    assert historial.status_code == 200, historial.text
    assert len(historial.json()) >= 1

    assign_response = client.post(
        "/api/activos/asignar",
        json={
            "empleado_id": empleado_id,
            "activos_ids": [fixture["activo_id"]],
        },
        auth=fixture["operador_auth"],
    )
    assert assign_response.status_code == 201, assign_response.text
    assert assign_response.json()["solicitud_id"] == solicitud_id
    assert assign_response.json()["activos_asignados"] == 1

    closed = client.patch(
        f"/api/procesos-onboarding/equipo/{proceso_id}/estado",
        json={"estado": "cerrado"},
        auth=fixture["jefe_auth"],
    )
    assert closed.status_code == 200, closed.text
    assert closed.json()["estado"] == "cerrado"
    assert closed.json()["especificacion_tecnica"]["tipo_computador"] == "Laptop"

    proceso = db_session.get(ProcesoOnboarding, proceso_id)
    assert proceso is not None
    assert proceso.estado == "cerrado"


def test_jefe_immediate_can_create_area_request_with_item(
    client: TestClient, db_session: Session
) -> None:
    fixture = _create_onboarding_fixture(db_session)

    solicitud_response = client.post(
        "/api/solicitudes/area",
        json={
            "area_id": fixture["area_id"],
            "descripcion": "Solicitud creada por jefe de área para prueba",
        },
        auth=fixture["jefe_auth"],
    )
    assert solicitud_response.status_code == 201, solicitud_response.text
    solicitud_id = solicitud_response.json()["id"]
    assert solicitud_response.json()["area_id"] == fixture["area_id"]

    solicitud_item_response = client.post(
        f"/api/solicitudes/area/{solicitud_id}/items",
        json={
            "item_id": fixture["item_id"],
            "cantidad_solicitada": 1,
            "requiere_validacion_jefe": False,
            "observaciones": "Item asociado a la solicitud creada por jefe",
        },
        auth=fixture["jefe_auth"],
    )
    assert solicitud_item_response.status_code == 201, solicitud_item_response.text
    assert solicitud_item_response.json()["item_id"] == fixture["item_id"]

    solicitud_items = client.get(
        f"/api/solicitudes/area/{solicitud_id}/items",
        auth=fixture["jefe_auth"],
    )
    assert solicitud_items.status_code == 200, solicitud_items.text
    assert solicitud_items.json()[0]["item_id"] == fixture["item_id"]


def test_cannot_create_two_area_operators_for_same_area(db_session: Session) -> None:
    suffix = uuid4().hex[:10]
    operator_role = db_session.scalar(select(Role).where(Role.name == "OPERADOR_AREA"))
    assert operator_role is not None

    gerencia = Gerencia(
        name=f"Operator Guard Gerencia {suffix}",
        description="Gerencia para validar operador único",
    )
    db_session.add(gerencia)
    db_session.flush()

    area = Area(name=f"Operator Guard Area {suffix}", id_gerencia=gerencia.id)
    db_session.add(area)
    db_session.flush()

    cargo = Cargo(
        name=f"Operator Guard Cargo {suffix}",
        description="Cargo para validar operador único",
        area_id=area.id,
    )
    db_session.add(cargo)
    db_session.flush()

    existing_operator = _create_user(
        suffix=suffix,
        username=f"operator_guard_{suffix}",
        email=f"operator-guard-{suffix}@example.com",
        full_name="Operador Area Existente",
        role_id=operator_role.id,
        cargo_id=cargo.id,
    )
    db_session.add(existing_operator)
    db_session.flush()
    area.id_responsable = existing_operator.id
    db_session.commit()

    with pytest.raises(HTTPException) as exc_info:
        create_user_service(
            db_session,
            username=f"operator_guard_new_{suffix}",
            email=f"operator-guard-new-{suffix}@example.com",
            password=PASSWORD,
            full_name="Operador Area Nuevo",
            role_id=operator_role.id,
            cargo_id=cargo.id,
            tipo_documento="Cédula de Ciudadanía",
            numero_documento=f"OPG-{suffix}",
        )

    assert exc_info.value.status_code == 409
    assert exc_info.value.detail == "El area ya tiene un operador asignado"


def _create_onboarding_fixture(db: Session) -> dict:
    suffix = uuid4().hex[:10]

    roles = {
        role.name: role
        for role in db.scalars(
            select(Role).where(Role.name.in_(["ROOT", "RRHH", "OPERADOR_AREA", "JEFE_INMEDIATO"]))
        )
    }
    missing_roles = {"RRHH", "OPERADOR_AREA", "JEFE_INMEDIATO"} - set(roles)
    assert not missing_roles, f"Faltan roles requeridos: {missing_roles}"

    gerencia = Gerencia(
        name=f"Deep Test Gerencia {suffix}",
        description="Gerencia de pruebas de integración",
    )
    db.add(gerencia)
    db.flush()

    area = Area(name=f"Deep Test Area {suffix}", id_gerencia=gerencia.id)
    db.add(area)
    db.flush()

    cargo = Cargo(
        name=f"Deep Test Cargo {suffix}",
        description="Cargo de pruebas de integración",
        area_id=area.id,
        es_operado=True,
    )
    db.add(cargo)
    db.flush()

    jefe_empleado = Empleado(
        nombre=f"Jefe Deep Test {suffix}",
        tipo_documento="Cédula de Ciudadanía",
        numero_documento=f"JDT-{suffix}",
        email=f"jefe-{suffix}@example.com",
        cargo_id=cargo.id,
    )
    db.add(jefe_empleado)
    db.flush()

    rrhh_user = _create_user(
        suffix=suffix,
        username=f"rrhh_{suffix}",
        email=f"rrhh-{suffix}@example.com",
        full_name="RRHH Deep Test",
        role_id=roles["RRHH"].id,
    )
    operador_user = _create_user(
        suffix=suffix,
        username=f"operador_{suffix}",
        email=f"operador-{suffix}@example.com",
        full_name="Operador Deep Test",
        role_id=roles["OPERADOR_AREA"].id,
        cargo_id=cargo.id,
        area_id=area.id,
    )
    jefe_user = _create_user(
        suffix=suffix,
        username=f"jefe_{suffix}",
        email=f"jefe-user-{suffix}@example.com",
        full_name="Jefe User Deep Test",
        role_id=roles["JEFE_INMEDIATO"].id,
        cargo_id=cargo.id,
        empleado_id=jefe_empleado.id,
    )
    db.add_all([rrhh_user, operador_user, jefe_user])

    item = Item(
        nombre=f"Laptop Catalog Deep Test {suffix}",
        descripcion="Item de catálogo para pruebas de integración",
        tipo_item="hardware",
        requiere_serial=True,
        area_id=area.id,
    )
    db.add(item)
    db.flush()

    activo = Activo(
        item_id=item.id,
        serial=f"SER-{suffix}",
        estado="disponible",
    )
    db.add(activo)
    db.flush()
    db.commit()

    return {
        "area_id": area.id,
        "cargo_id": cargo.id,
        "jefe_empleado_id": jefe_empleado.id,
        "jefe_user_id": jefe_user.id,
        "item_id": item.id,
        "activo_id": activo.id,
        "suffix": suffix,
        "documento": f"CDT-{suffix}",
        "empleado_email": f"colaborador-{suffix}@example.com",
        "rrhh_auth": (rrhh_user.username, PASSWORD),
        "operador_auth": (operador_user.username, PASSWORD),
        "jefe_auth": (jefe_user.username, PASSWORD),
        "target_user": {
            "username": f"colaborador_{suffix}",
            "email": f"colaborador-user-{suffix}@example.com",
            "role_id": roles["OPERADOR_AREA"].id,
            "cargo_id": cargo.id,
        },
    }


def _create_user(
    *,
    suffix: str,
    username: str,
    email: str,
    full_name: str,
    role_id: int,
    cargo_id: int | None = None,
    empleado_id: int | None = None,
    area_id: int | None = None,
) -> User:
    return User(
        username=username,
        email=email,
        full_name=f"{full_name} {suffix}",
        hashed_password=hash_password(PASSWORD),
        role_id=role_id,
        cargo_id=cargo_id,
        empleado_id=empleado_id,
        area_id=area_id,
    )


def _attach_user_to_created_employee(
    db: Session,
    empleado_id: int,
    target_user: dict,
) -> None:
    user = User(
        username=target_user["username"],
        email=target_user["email"],
        full_name="Colaborador User Deep Test",
        hashed_password=hash_password(PASSWORD),
        role_id=target_user["role_id"],
        cargo_id=target_user["cargo_id"],
        empleado_id=empleado_id,
    )
    db.add(user)
    db.commit()


def _page_contains_id(page: dict, row_id: int) -> bool:
    return any(item["id"] == row_id for item in page.get("items", []))
