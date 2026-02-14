import os
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.pool import StaticPool
from sqlalchemy.orm import sessionmaker

os.environ["DATABASE_URL"] = "sqlite+pysqlite:///:memory:"

from app.deps import get_db
from app.main import app
from app.models import Base

engine = create_engine(
    "sqlite+pysqlite:///:memory:",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base.metadata.create_all(bind=engine)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db
client = TestClient(app)


def test_health():
    resp = client.get("/health")
    assert resp.status_code == 200
    assert resp.json() == {"status": "ok"}


def test_note_crud_flow():
    created = client.post("/notes", json={"content": "hello"})
    assert created.status_code == 201
    note = created.json()
    note_id = note["id"]

    listed = client.get("/notes")
    assert listed.status_code == 200
    assert any(n["id"] == note_id for n in listed.json())

    fetched = client.get(f"/notes/{note_id}")
    assert fetched.status_code == 200
    assert fetched.json()["content"] == "hello"

    updated = client.put(f"/notes/{note_id}", json={"content": "updated"})
    assert updated.status_code == 200
    assert updated.json()["content"] == "updated"

    deleted = client.delete(f"/notes/{note_id}")
    assert deleted.status_code == 204

    missing = client.get(f"/notes/{note_id}")
    assert missing.status_code == 404
