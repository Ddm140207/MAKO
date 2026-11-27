import os
os.environ.setdefault("APP_ENV", "testing")
import pytest
import asyncio
from httpx import AsyncClient, ASGITransport
from app.main import app
from app.db.session import engine, Base
from app.services.tool_setup import register_tools

@pytest.fixture(scope="session")
def event_loop():
    loop = asyncio.new_event_loop()
    yield loop
    loop.close()

@pytest.fixture(autouse=True)
async def reset_db():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
        await conn.run_sync(Base.metadata.create_all)
    register_tools()
    yield

@pytest.fixture
async def client():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac