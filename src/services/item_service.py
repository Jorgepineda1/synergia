from fastapi import HTTPException
from fastapi_pagination import Page
from fastapi_pagination.ext.sqlalchemy import paginate
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from src.models.area import Area
from src.models.item import Item
from src.schemas.item import ItemCreate, ItemUpdate


ITEM_LOAD_OPTIONS = (selectinload(Item.area),)


def list_items_service(
    db: Session,
    *,
    area_id: int | None = None,
    tipo_item: str | None = None,
    search: str | None = None,
    activo: bool | None = True,
) -> Page[Item]:
    stmt = select(Item).options(*ITEM_LOAD_OPTIONS).order_by(Item.nombre.asc(), Item.id.asc())
    if area_id is not None:
        stmt = stmt.where(Item.area_id == area_id)
    if tipo_item:
        stmt = stmt.where(Item.tipo_item == tipo_item)
    if search:
        term = f"%{search.strip()}%"
        stmt = stmt.where(Item.nombre.ilike(term) | Item.descripcion.ilike(term))
    if activo is not None:
        stmt = stmt.where(Item.activo == activo)
    return paginate(db, stmt)


def get_item_service(db: Session, item_id: int, *, activo: bool | None = None) -> Item:
    stmt = select(Item).options(*ITEM_LOAD_OPTIONS).where(Item.id == item_id)
    if activo is not None:
        stmt = stmt.where(Item.activo == activo)
    item = db.scalar(stmt)
    if item is None:
        raise HTTPException(status_code=404, detail="Item no encontrado")
    return item


def create_item_service(db: Session, payload: ItemCreate) -> Item:
    area = db.get(Area, payload.area_id)
    if area is None or not area.state:
        raise HTTPException(status_code=404, detail="Area no encontrada")

    exists = db.scalar(
        select(Item.id).where(
            Item.nombre == payload.nombre,
            Item.area_id == payload.area_id,
        )
    )
    if exists is not None:
        raise HTTPException(status_code=409, detail="Ya existe un item con ese nombre en el área")

    item = Item(
        nombre=payload.nombre,
        descripcion=payload.descripcion,
        tipo_item=payload.tipo_item,
        requiere_serial=payload.requiere_serial,
        area_id=payload.area_id,
        activo=payload.activo,
    )
    db.add(item)
    db.commit()
    return get_item_service(db, item.id)


def update_item_service(db: Session, item_id: int, payload: ItemUpdate) -> Item:
    item = db.get(Item, item_id)
    if item is None:
        raise HTTPException(status_code=404, detail="Item no encontrado")

    if payload.area_id is not None:
        area = db.get(Area, payload.area_id)
        if area is None or not area.state:
            raise HTTPException(status_code=404, detail="Area no encontrada")
        item.area_id = payload.area_id

    if payload.nombre is not None:
        duplicate = db.scalar(
            select(Item.id).where(
                Item.nombre == payload.nombre,
                Item.area_id == item.area_id,
                Item.id != item_id,
            )
        )
        if duplicate is not None:
            raise HTTPException(status_code=409, detail="Ya existe un item con ese nombre en el área")
        item.nombre = payload.nombre

    if payload.descripcion is not None:
        item.descripcion = payload.descripcion
    if payload.tipo_item is not None:
        item.tipo_item = payload.tipo_item
    if payload.requiere_serial is not None:
        item.requiere_serial = payload.requiere_serial
    if payload.activo is not None:
        item.activo = payload.activo

    db.commit()
    return get_item_service(db, item.id)


def delete_item_service(db: Session, item_id: int) -> None:
    item = db.get(Item, item_id)
    if item is None:
        raise HTTPException(status_code=404, detail="Item no encontrado")
    item.activo = False
    db.commit()
