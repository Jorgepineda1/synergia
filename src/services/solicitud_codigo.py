"""Códigos visibles de onboarding: SOL-{AREA}-{EMPLEADO} (proceso y solicitudes)."""

from __future__ import annotations

import re
import unicodedata
from typing import Any

from sqlalchemy import select
from sqlalchemy.orm import Session

from src.models.proceso_onboarding import ProcesoOnboarding
from src.models.solicitud import Solicitud

CODIGO_MAX_LENGTH = 30


def normalize_codigo_part(value: str, *, max_len: int) -> str:
    normalized = unicodedata.normalize("NFKD", value or "")
    ascii_text = normalized.encode("ascii", "ignore").decode("ascii")
    cleaned = re.sub(r"[^A-Za-z0-9]+", "", ascii_text)
    return (cleaned[:max_len] or "NA").upper()


def build_onboarding_solicitud_codigo(area_name: str, empleado_nombre: str) -> str:
    """Formato: SOL-{AREA}-{EMPLEADO} (sin IDs, solo nombres normalizados)."""
    area_part = normalize_codigo_part(area_name, max_len=10)
    employee_part = normalize_codigo_part(empleado_nombre, max_len=14)
    return f"SOL-{area_part}-{employee_part}"[:CODIGO_MAX_LENGTH]


build_onboarding_codigo = build_onboarding_solicitud_codigo


def _generate_unique_codigo(
    db: Session,
    prefix: str,
    *,
    model: type[Any],
    column_name: str,
    error_label: str,
) -> str:
    column = getattr(model, column_name)
    base = prefix[:CODIGO_MAX_LENGTH]
    if db.scalar(select(model.id).where(column == base)) is None:
        return base

    for suffix in range(2, 100):
        tail = str(suffix)
        trimmed = prefix[: CODIGO_MAX_LENGTH - len(tail) - 1]
        candidate = f"{trimmed}-{tail}"
        if db.scalar(select(model.id).where(column == candidate)) is None:
            return candidate

    raise ValueError(f"No fue posible generar un código único para {error_label}")


def generate_unique_solicitud_codigo(db: Session, prefix: str) -> str:
    return _generate_unique_codigo(
        db,
        prefix,
        model=Solicitud,
        column_name="codigo",
        error_label="la solicitud",
    )


def generate_unique_proceso_codigo(db: Session, prefix: str) -> str:
    return _generate_unique_codigo(
        db,
        prefix,
        model=ProcesoOnboarding,
        column_name="codigo_proceso",
        error_label="el proceso",
    )
