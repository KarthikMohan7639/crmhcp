from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

# Standard fallback if not overridden
SQLALCHEMY_DATABASE_URL = "postgresql://postgres:postgres@localhost:5432/hcp_crm_db"

engine = create_engine(SQLALCHEMY_DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
