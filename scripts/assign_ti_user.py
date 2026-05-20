from sqlalchemy import select, text
from src.settings.database import SessionLocal
from src.models.user import User
from src.models.role import Role

EMAIL = 'y.vill@utp.edu.co'
AREA_ID = 43
CARGO_ID = 42

if __name__ == '__main__':
    with SessionLocal() as db:
        # find a ROOT user id
        root_id = db.scalar(select(User.id).join(Role, User.role_id == Role.id).where(Role.name == 'ROOT').limit(1))
        if root_id is None:
            print('No ROOT user found. Aborting.')
            raise SystemExit(1)
        print('Using ROOT id:', root_id)

        # set session-local app context
        db.execute(text("SELECT set_config('app.user_id', :uid, true)"), {'uid': str(root_id)})
        db.execute(text("SELECT set_config('app.role', 'ROOT', true)"))

        user = db.scalar(select(User).where(User.email == EMAIL))
        if user is None:
            print('User not found:', EMAIL)
            raise SystemExit(1)

        print('Before:', user.id, user.email, 'area_id=', user.area_id, 'cargo_id=', user.cargo_id)
        user.area_id = AREA_ID
        user.cargo_id = CARGO_ID
        db.add(user)
        db.commit()
        db.refresh(user)
        print('After:', user.id, user.email, 'area_id=', user.area_id, 'cargo_id=', user.cargo_id)
