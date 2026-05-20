from sqlalchemy.orm import sessionmaker
from src.models import Area, User, Role
from src.settings.database import engine
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
db = SessionLocal()

# Get or create the 'OPERADOR_AREA' role
role_operador = db.query(Role).filter(Role.name == "OPERADOR_AREA").first()
if not role_operador:
    role_operador = Role(name="OPERADOR_AREA", description="Operador de área")
    db.add(role_operador)
    db.commit()

areas = db.query(Area).all()
for area in areas:
    email = f"operador_{area.name.lower().replace(' ', '_')}@example.com"
    password = "password123"
    hashed_password = pwd_context.hash(password)
    user = db.query(User).filter(User.email == email).first()
    if not user:
        user = User(
            username=email,
            email=email,
            full_name=f"Operador {area.name}",
            hashed_password=hashed_password,
            role_id=role_operador.id,
            area_id=area.id,
            is_active=True,
            state=True,
        )
        db.add(user)
        print(f"Created user: {email}, password: {password}")
    else:
        print(f"User already exists: {email}")

# Create TI user with the requested email
# Use a distinct password and keep the user active for TI workflows.
ti_email = "y.vill@utp.edu.co"
ti_password = "PasswordTi2026!"
ti_user = db.query(User).filter(User.email == ti_email).first()
if not ti_user:
    ti_user = User(
        username=ti_email,
        email=ti_email,
        full_name="Operador TI",
        hashed_password=pwd_context.hash(ti_password),
        role_id=role_operador.id,
        area_id=None,
        is_active=True,
        state=True,
    )
    db.add(ti_user)
    print(f"Created TI user: {ti_email}, password: {ti_password}")
else:
    print(f"TI user already exists: {ti_email}")

db.commit()
db.close()