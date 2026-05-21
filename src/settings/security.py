from fastapi import HTTPException, status

try:
    import bcrypt
except ImportError:  # pragma: no cover
    bcrypt = None


def hash_password(password: str) -> str:
    if bcrypt is None:
        raise RuntimeError("bcrypt no está instalado")
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    if bcrypt is None:
        return False
    try:
        return bcrypt.checkpw(
            plain_password.encode("utf-8"),
            hashed_password.encode("utf-8"),
        )
    except ValueError:
        return False


def unauthorized_exception(detail: str = "Credenciales inválidas") -> HTTPException:
    return HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail=detail,
        headers={"WWW-Authenticate": "Basic"},
    )
