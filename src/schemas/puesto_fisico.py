from pydantic import BaseModel, Field


class PuestoCeldaRead(BaseModel):
    activo_id: int
    serial: str
    sede: int
    piso: int
    seccion: int
    numero: int
    disponible: bool
    ocupante_empleado_id: int | None = None
    ocupante_nombre: str | None = None


class PuestoSeccionRead(BaseModel):
    seccion: int
    label: str
    puestos: list[PuestoCeldaRead]


class PlanoPisoRead(BaseModel):
    sede: int
    sede_label: str
    piso: int
    label: str
    secciones: list[PuestoSeccionRead]
    area_nombre: str


class ColaboradorPuestoRead(BaseModel):
    empleado_id: int
    empleado_nombre: str
    proceso_id: int
    proceso_codigo: str | None
    solicitud_id: int | None = None
    proceso_estado: str | None = None
    puede_asignar: bool = True
    motivo_bloqueo: str | None = None
    puesto_asignado_serial: str | None = None
    puesto_asignado_activo_id: int | None = None


class AsignarPuestoFisicoRequest(BaseModel):
    empleado_id: int = Field(..., gt=0)
    activo_id: int = Field(..., gt=0)


class AsignarPuestoFisicoResponse(BaseModel):
    solicitud_id: int
    empleado_id: int
    activo_id: int
    serial: str
    estado: str = "exitosa"
