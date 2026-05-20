from argparse import ArgumentParser
from datetime import date, timedelta
from secrets import token_hex

from sqlalchemy import select

from src.models.area import Area
from src.models.item import Item
from src.models.role import Role
from src.models.solicitud import Solicitud
from src.models.solicitud_item import SolicitudItem
from src.models.user import User
from src.settings.database import SessionLocal


def build_args() -> ArgumentParser:
    parser = ArgumentParser(
        description="Insert a test solicitud and solicitud_item for area 43."
    )
    parser.add_argument(
        "--area-id",
        type=int,
        default=43,
        help="ID del área para la solicitud (por defecto 43)",
    )
    parser.add_argument(
        "--item-id",
        type=int,
        default=None,
        help="ID del item a asociar a la solicitud. Si no se provee, se tomará el primer item activo del área.",
    )
    parser.add_argument(
        "--created-by-user-id",
        type=int,
        default=None,
        help="ID del usuario que crea la solicitud. Si no se provee se usará el responsable del área o el operador.",
    )
    parser.add_argument(
        "--cantidad",
        type=int,
        default=1,
        help="Cantidad solicitada para el item asociado.",
    )
    parser.add_argument(
        "--descripcion",
        type=str,
        default="Solicitud de prueba para área 43",
        help="Descripción de la solicitud.",
    )
    parser.add_argument(
        "--fecha-limite",
        type=str,
        default=None,
        help="Fecha límite en formato YYYY-MM-DD. Si no se provee, se deja vacía.",
    )
    return parser


def generate_unique_code(db, prefix: str) -> str:
    for _ in range(10):
        candidate = f"{prefix}-{token_hex(2).upper()}"
        exists = db.scalar(select(Solicitud.id).where(Solicitud.codigo == candidate))
        if exists is None:
            return candidate
    raise RuntimeError("No fue posible generar un código único para la solicitud")


def main() -> None:
    parser = build_args()
    args = parser.parse_args()

    fecha_limite = None
    if args.fecha_limite:
        fecha_limite = date.fromisoformat(args.fecha_limite)

    with SessionLocal() as db:
        area = db.get(Area, args.area_id)
        if area is None or not getattr(area, "state", True):
            raise SystemExit(f"Área {args.area_id} no encontrada o inactiva")

        operator = db.scalar(
            select(User)
            .join(Role, User.role_id == Role.id)
            .where(Role.name == "OPERADOR_AREA", User.area_id == area.id)
            .limit(1)
        )
        if operator is None:
            raise SystemExit(
                f"No existe un operador de área para el área {area.id}. Inserta primero un usuario con role OPERADOR_AREA y area_id={area.id}."
            )

        if args.created_by_user_id:
            created_by = db.get(User, args.created_by_user_id)
            if created_by is None:
                raise SystemExit(f"Usuario creador {args.created_by_user_id} no encontrado")
        elif area.id_responsable is not None:
            created_by = db.get(User, area.id_responsable)
            if created_by is None:
                raise SystemExit(f"Responsable de área {area.id_responsable} no encontrado")
        else:
            created_by = operator

        if args.item_id:
            item = db.get(Item, args.item_id)
            if item is None or not item.activo:
                raise SystemExit(f"Item {args.item_id} no encontrado o inactivo")
            if item.area_id != area.id:
                raise SystemExit(f"Item {item.id} no pertenece al área {area.id}")
        else:
            item = db.scalar(
                select(Item)
                .where(Item.area_id == area.id, Item.activo.is_(True))
                .limit(1)
            )
            if item is None:
                raise SystemExit(
                    f"No se encontró ningún item activo en el área {area.id}. Provee --item-id o crea un item activo en el área."
                )

        solicitud = Solicitud(
            codigo=generate_unique_code(db, f"SOL-AREA-{area.id}"),
            onboarding_id=None,
            area_id=area.id,
            descripcion=args.descripcion,
            estado="pendiente",
            fecha_limite=fecha_limite,
            responsable_asignado=area.id_responsable or created_by.id,
            usuario_id=operator.id,
            creado_por=created_by.id,
            operator_id=operator.id,
        )
        db.add(solicitud)
        db.commit()
        db.refresh(solicitud)

        solicitud_item = SolicitudItem(
            solicitud_id=solicitud.id,
            item_id=item.id,
            cantidad_solicitada=args.cantidad,
            estado="pendiente",
            fecha_limite=(fecha_limite if fecha_limite else None),
            requiere_validacion_jefe=False,
            observaciones="Item asociado a solicitud de prueba",
        )
        db.add(solicitud_item)
        db.commit()
        db.refresh(solicitud_item)

        print("Solicitud creada correctamente:")
        print(f"  solicitud_id={solicitud.id}")
        print(f"  codigo={solicitud.codigo}")
        print(f"  area_id={solicitud.area_id}")
        print(f"  usuario_id={solicitud.usuario_id}")
        print(f"  operator_id={solicitud.operator_id}")
        print("SolicitudItem creada correctamente:")
        print(f"  solicitud_item_id={solicitud_item.id}")
        print(f"  item_id={solicitud_item.item_id}")
        print(f"  cantidad_solicitada={solicitud_item.cantidad_solicitada}")


if __name__ == "__main__":
    main()
