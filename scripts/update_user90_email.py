import os
import sys
from sqlalchemy import select, text

# Ensure project root is on sys.path so `src` package is importable
sys.path.insert(0, os.getcwd())
from src.settings.database import SessionLocal
from src.models.user import User


def main():
    db = SessionLocal()
    try:
        db.execute(
            text("SELECT set_config('app.user_id', :user_id, true), set_config('app.role', :role_name, true)"),
            {"user_id": "90", "role_name": "OPERADOR_AREA"},
        )
        user = db.scalar(select(User).where(User.id == 90))
        print('Before:', getattr(user, 'id', None), getattr(user, 'email', None))
        user.email = 'y.villa@utp.edu.co'
        db.add(user)
        db.commit()
        user2 = db.scalar(select(User).where(User.id == 90))
        print('After:', getattr(user2, 'id', None), getattr(user2, 'email', None))
    finally:
        db.close()


if __name__ == '__main__':
    main()
