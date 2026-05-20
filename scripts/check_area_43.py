from sqlalchemy import select
from src.settings.database import SessionLocal
from src.models.area import Area
from src.models.user import User
from src.models.role import Role
from src.models.item import Item

with SessionLocal() as db:
    area = db.get(Area, 43)
    operator = db.scalar(
        select(User)
        .join(Role)
        .where(Role.name == 'OPERADOR_AREA', User.area_id == 43)
        .limit(1)
    )
    item = db.scalar(
        select(Item)
        .where(Item.area_id == 43, Item.activo.is_(True))
        .limit(1)
    )

    print('area:', bool(area), getattr(area, 'name', None))
    if area:
        print('  state:', getattr(area, 'state', None))
    print('operator:', bool(operator), getattr(operator, 'id', None), getattr(operator, 'email', None))
    if operator:
        print('  role:', getattr(operator.role, 'name', None))
    print('item:', bool(item), getattr(item, 'id', None), getattr(item, 'nombre', None))
