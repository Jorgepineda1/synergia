import re
from typing import TYPE_CHECKING

SERIAL_PATTERN = re.compile(r"^SED(\d+)-P(\d+)-S(\d+)-E(\d+)$", re.IGNORECASE)
LEGACY_SERIAL_PATTERN = re.compile(r"^P(\d+)-S(\d+)-E(\d+)$", re.IGNORECASE)

if TYPE_CHECKING:
    from src.models.activo import Activo


def parse_puesto_serial(serial: str | None) -> tuple[int, int, int, int] | None:
    if not serial:
        return None
    normalized = serial.strip()
    match = SERIAL_PATTERN.match(normalized)
    if match:
        return (
            int(match.group(1)),
            int(match.group(2)),
            int(match.group(3)),
            int(match.group(4)),
        )
    legacy = LEGACY_SERIAL_PATTERN.match(normalized)
    if legacy:
        return 1, int(legacy.group(1)), int(legacy.group(2)), int(legacy.group(3))
    return None


def build_puesto_serial(sede: int, piso: int, seccion: int, numero: int) -> str:
    return f"SED{sede}-P{piso}-S{seccion}-E{numero:02d}"


def is_puesto_fisico_serial(serial: str | None) -> bool:
    return parse_puesto_serial(serial) is not None


def is_puesto_fisico_activo(activo: "Activo") -> bool:
    return is_puesto_fisico_serial(activo.serial)
