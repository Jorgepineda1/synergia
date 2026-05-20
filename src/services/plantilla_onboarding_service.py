from datetime import date

from fastapi import HTTPException
from fastapi_pagination import Page
from fastapi_pagination.ext.sqlalchemy import paginate
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from src.models.cargos import Cargo
from src.models.item import Item
from src.models.plantilla_item import PlantillaItem
from src.models.plantilla_onboarding import PlantillaOnboarding
from src.schemas.plantilla_onboarding import (
    PlantillaItemCreate,
    PlantillaItemUpdate,
    PlantillaOnboardingCreate,
    PlantillaOnboardingUpdate,
)


PLANTILLA_LOAD_OPTIONS = (
    selectinload(PlantillaOnboarding.cargo),
    selectinload(PlantillaOnboarding.items).selectinload(PlantillaItem.item).selectinload(Item.area),
)


def list_plantillas_service(
    db: Session,
    *,
    cargo_id: int | None = None,
    activa: bool | None = None,
) -> Page[PlantillaOnboarding]:
    stmt = select(PlantillaOnboarding).options(*PLANTILLA_LOAD_OPTIONS).order_by(
        PlantillaOnboarding.cargo_id.asc(),
        PlantillaOnboarding.version.desc(),
    )
    if cargo_id is not None:
        stmt = stmt.where(PlantillaOnboarding.cargo_id == cargo_id)
    if activa is not None:
        stmt = stmt.where(PlantillaOnboarding.activa == activa)
    return paginate(db, stmt)


def get_plantilla_service(db: Session, plantilla_id: int) -> PlantillaOnboarding:
    plantilla = db.scalar(
        select(PlantillaOnboarding)
        .options(*PLANTILLA_LOAD_OPTIONS)
        .where(PlantillaOnboarding.id == plantilla_id)
    )
    if plantilla is None:
        raise HTTPException(status_code=404, detail="Plantilla de onboarding no encontrada")
    return plantilla


def get_active_plantilla_for_cargo(
    db: Session,
    cargo_id: int,
    fecha: date,
) -> PlantillaOnboarding | None:
    return db.scalar(
        select(PlantillaOnboarding)
        .options(*PLANTILLA_LOAD_OPTIONS)
        .where(
            PlantillaOnboarding.cargo_id == cargo_id,
            PlantillaOnboarding.activa.is_(True),
            PlantillaOnboarding.vigente_desde <= fecha,
            (PlantillaOnboarding.vigente_hasta.is_(None))
            | (PlantillaOnboarding.vigente_hasta >= fecha),
        )
        .order_by(PlantillaOnboarding.version.desc(), PlantillaOnboarding.id.desc())
    )


def create_plantilla_service(
    db: Session,
    payload: PlantillaOnboardingCreate,
) -> PlantillaOnboarding:
    cargo = db.get(Cargo, payload.cargo_id)
    if cargo is None or not cargo.state:
        raise HTTPException(status_code=404, detail="Cargo no encontrado")

    exists = db.scalar(
        select(PlantillaOnboarding.id).where(
            PlantillaOnboarding.cargo_id == payload.cargo_id,
            PlantillaOnboarding.version == payload.version,
        )
    )
    if exists is not None:
        raise HTTPException(status_code=409, detail="Ya existe una plantilla con esa versión para el cargo")

    _validate_plantilla_items(db, payload.items)
    plantilla = PlantillaOnboarding(
        cargo_id=payload.cargo_id,
        version=payload.version,
        vigente_desde=payload.vigente_desde,
        vigente_hasta=payload.vigente_hasta,
        activa=payload.activa,
    )
    db.add(plantilla)
    db.flush()
    for item_payload in payload.items:
        db.add(_build_plantilla_item(plantilla.id, item_payload))
    db.commit()
    return get_plantilla_service(db, plantilla.id)


def update_plantilla_service(
    db: Session,
    plantilla_id: int,
    payload: PlantillaOnboardingUpdate,
) -> PlantillaOnboarding:
    plantilla = db.get(PlantillaOnboarding, plantilla_id)
    if plantilla is None:
        raise HTTPException(status_code=404, detail="Plantilla de onboarding no encontrada")

    if payload.version is not None and payload.version != plantilla.version:
        exists = db.scalar(
            select(PlantillaOnboarding.id).where(
                PlantillaOnboarding.cargo_id == plantilla.cargo_id,
                PlantillaOnboarding.version == payload.version,
                PlantillaOnboarding.id != plantilla_id,
            )
        )
        if exists is not None:
            raise HTTPException(status_code=409, detail="Ya existe una plantilla con esa versión para el cargo")
        plantilla.version = payload.version
    if payload.vigente_desde is not None:
        plantilla.vigente_desde = payload.vigente_desde
    if payload.vigente_hasta is not None:
        plantilla.vigente_hasta = payload.vigente_hasta
    if payload.activa is not None:
        plantilla.activa = payload.activa

    db.commit()
    return get_plantilla_service(db, plantilla.id)


def add_plantilla_item_service(
    db: Session,
    plantilla_id: int,
    payload: PlantillaItemCreate,
) -> PlantillaOnboarding:
    plantilla = db.get(PlantillaOnboarding, plantilla_id)
    if plantilla is None:
        raise HTTPException(status_code=404, detail="Plantilla de onboarding no encontrada")
    _validate_plantilla_items(db, [payload])
    duplicate = db.scalar(
        select(PlantillaItem.id).where(
            PlantillaItem.plantilla_id == plantilla_id,
            PlantillaItem.item_id == payload.item_id,
        )
    )
    if duplicate is not None:
        raise HTTPException(status_code=409, detail="El item ya existe en la plantilla")
    db.add(_build_plantilla_item(plantilla_id, payload))
    db.commit()
    return get_plantilla_service(db, plantilla_id)


def update_plantilla_item_service(
    db: Session,
    plantilla_id: int,
    plantilla_item_id: int,
    payload: PlantillaItemUpdate,
) -> PlantillaOnboarding:
    row = db.scalar(
        select(PlantillaItem).where(
            PlantillaItem.id == plantilla_item_id,
            PlantillaItem.plantilla_id == plantilla_id,
        )
    )
    if row is None:
        raise HTTPException(status_code=404, detail="Item de plantilla no encontrado")
    if payload.item_id is not None:
        duplicate = db.scalar(
            select(PlantillaItem.id).where(
                PlantillaItem.plantilla_id == plantilla_id,
                PlantillaItem.item_id == payload.item_id,
                PlantillaItem.id != plantilla_item_id,
            )
        )
        if duplicate is not None:
            raise HTTPException(status_code=409, detail="El item ya existe en la plantilla")
        _validate_plantilla_items(
            db,
            [
                PlantillaItemCreate(
                    item_id=payload.item_id,
                    cantidad_solicitada=(
                        payload.cantidad_solicitada
                        if payload.cantidad_solicitada is not None
                        else row.cantidad_solicitada
                    ),
                    sla_dias=payload.sla_dias if payload.sla_dias is not None else row.sla_dias,
                    requiere_validacion_jefe=(
                        payload.requiere_validacion_jefe
                        if payload.requiere_validacion_jefe is not None
                        else row.requiere_validacion_jefe
                    ),
                )
            ],
        )
        row.item_id = payload.item_id
    if payload.cantidad_solicitada is not None:
        row.cantidad_solicitada = payload.cantidad_solicitada
    if payload.sla_dias is not None:
        row.sla_dias = payload.sla_dias
    if payload.requiere_validacion_jefe is not None:
        row.requiere_validacion_jefe = payload.requiere_validacion_jefe
    db.commit()
    return get_plantilla_service(db, plantilla_id)


def delete_plantilla_item_service(
    db: Session,
    plantilla_id: int,
    plantilla_item_id: int,
) -> PlantillaOnboarding:
    row = db.scalar(
        select(PlantillaItem).where(
            PlantillaItem.id == plantilla_item_id,
            PlantillaItem.plantilla_id == plantilla_id,
        )
    )
    if row is None:
        raise HTTPException(status_code=404, detail="Item de plantilla no encontrado")
    db.delete(row)
    db.commit()
    return get_plantilla_service(db, plantilla_id)


def delete_plantilla_service(db: Session, plantilla_id: int) -> None:
    plantilla = db.get(PlantillaOnboarding, plantilla_id)
    if plantilla is None:
        raise HTTPException(status_code=404, detail="Plantilla de onboarding no encontrada")
    plantilla.activa = False
    db.commit()


def _validate_plantilla_items(
    db: Session,
    items: list[PlantillaItemCreate],
) -> None:
    if not items:
        return
    item_ids = [item.item_id for item in items]
    if len(item_ids) != len(set(item_ids)):
        raise HTTPException(status_code=400, detail="No se pueden repetir items en una plantilla")
    existing_ids = set(db.scalars(select(Item.id).where(Item.id.in_(item_ids), Item.activo.is_(True))).all())
    missing_ids = set(item_ids) - existing_ids
    if missing_ids:
        raise HTTPException(status_code=404, detail=f"Items no encontrados o inactivos: {sorted(missing_ids)}")


def _build_plantilla_item(
    plantilla_id: int,
    payload: PlantillaItemCreate,
) -> PlantillaItem:
    return PlantillaItem(
        plantilla_id=plantilla_id,
        item_id=payload.item_id,
        cantidad_solicitada=payload.cantidad_solicitada,
        sla_dias=payload.sla_dias,
        requiere_validacion_jefe=payload.requiere_validacion_jefe,
    )
