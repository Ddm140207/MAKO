import pytest
from app.core.config import get_settings
from app.domains.intelligence.gateway import LLMGateway
from app.domains.agents.graph import ChiefAgentGraph


@pytest.mark.asyncio
async def test_chief_graph_returns_plan():
    llm = LLMGateway()
    graph = ChiefAgentGraph(llm)
    plan = await graph.run("Find 200 solar panels")
    assert isinstance(plan, list)
    assert len(plan) >= 4
    assert all("title" in p and "objective" in p for p in plan)