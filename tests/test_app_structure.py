import ast
from pathlib import Path

from src.main import app


def test_actor_based_routes_are_not_registered() -> None:
    paths = {route.path for route in app.routes}

    assert not any(path.startswith("/api/jefe-area") for path in paths)
    assert not any(path.startswith("/api/operador-area") for path in paths)


def test_resource_based_routes_are_registered() -> None:
    paths = {route.path for route in app.routes}

    expected_paths = {
        "/api/empleados/area",
        "/api/empleados/subordinados",
        "/api/procesos-onboarding/area",
        "/api/procesos-onboarding/equipo",
        "/api/procesos-onboarding/equipo/{proceso_id}/estado",
        "/api/solicitudes/area",
        "/api/solicitudes/area/{solicitud_id}/items",
        "/api/solicitudes/items/{solicitud_item_id}",
        "/api/activos/asignar",
        "/api/especificaciones-tecnicas/onboarding/{proceso_id}",
    }

    assert expected_paths.issubset(paths)


def test_routes_import_only_onboarding_facade_service() -> None:
    route_file = Path("src/routes/procesos_onboarding.py")
    tree = ast.parse(route_file.read_text())
    imported_modules = {
        node.module
        for node in ast.walk(tree)
        if isinstance(node, ast.ImportFrom) and node.module
    }

    internal_modules = {
        "src.services.proceso_onboarding_query_service",
        "src.services.proceso_onboarding_state_service",
        "src.services.proceso_onboarding_creation_service",
        "src.services.proceso_onboarding_mapper",
    }

    assert "src.services.proceso_onboarding_service" in imported_modules
    assert imported_modules.isdisjoint(internal_modules)


def test_removed_onboarding_modules_are_not_imported() -> None:
    source_files = [
        *Path("src/routes").glob("*.py"),
        *Path("src/services").glob("*.py"),
        *Path("src/models").glob("*.py"),
        *Path("src/schemas").glob("*.py"),
    ]
    source = "\n".join(path.read_text() for path in source_files)

    removed_names = {
        "proceso_onboarding_presenter",
        "OnboardingEspecificacionJefe",
        "onboarding_especificaciones_jefe",
        "operador_area",
        "jefe_area",
    }

    for removed_name in removed_names:
        assert removed_name not in source
