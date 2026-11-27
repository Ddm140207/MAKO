from __future__ import annotations
import json
import re
from typing import TypedDict
from langgraph.graph import StateGraph, END, START
from app.domains.intelligence.gateway import LLMGateway


class ChiefState(TypedDict):
    objective: str
    plan: list[dict]


class ChiefAgentGraph:
    def __init__(self, llm: LLMGateway):
        self.llm = llm
        self.graph = self._build()

    def _build(self):
        graph = StateGraph(ChiefState)

        async def analyze(state: ChiefState) -> ChiefState:
            return {"objective": state["objective"], "plan": []}

        async def plan(state: ChiefState) -> ChiefState:
            objective = state["objective"]
            plan = await self._plan(objective)
            return {"objective": objective, "plan": plan}

        graph.add_node("analyze", analyze)
        graph.add_node("plan", plan)
        graph.add_edge(START, "analyze")
        graph.add_edge("analyze", "plan")
        graph.add_edge("plan", END)
        return graph.compile()

    async def run(self, objective: str) -> list[dict]:
        result = await self.graph.ainvoke({"objective": objective, "plan": []})
        return result.get("plan", [])

    async def _plan(self, objective: str) -> list[dict]:
        if self.llm.configured:
            res = await self.llm.complete(
                prompt=f"Decompose this business objective into 4-8 concrete tasks. Objective: {objective}\n"
                       "Return JSON array of objects with keys: title, objective, agent, tools, depends_on. "
                       "Agents: research, sourcing, negotiation, compliance, logistics, settlement, risk. "
                       "Tools available: knowledge.search, firecrawl.search, firecrawl.scrape, elevenlabs.call, solana.usdc_balance, compliance.check, risk.assess. "
                       "Only output JSON.",
                system="You are MAKO Chief Agent. Output only valid JSON.",
            )
            text = res.get("text")
            if text:
                m = re.search(r"\[.*\]", text, re.S)
                if m:
                    try:
                        arr = json.loads(m.group(0))
                        if isinstance(arr, list) and arr:
                            return [
                                {
                                    "title": a.get("title", "Task"),
                                    "objective": a.get("objective", objective),
                                    "agent": a.get("agent"),
                                    "tools": a.get("tools", []),
                                    "depends_on": a.get("depends_on", []),
                                    "requires_approval": a.get("requires_approval", False),
                                }
                                for a in arr
                            ]
                    except Exception:
                        pass
        return [
            {"title": "Interpret and scope the objective", "objective": f"Clarify requirements for: {objective}", "agent": "research", "tools": [], "depends_on": [], "requires_approval": False},
            {"title": "Research market and suppliers", "objective": f"Discover suppliers and market data for: {objective}", "agent": "research", "tools": ["knowledge.search", "firecrawl.search", "firecrawl.scrape"], "depends_on": [0], "requires_approval": False},
            {"title": "Source and compare offers", "objective": "Collect and compare supplier offers", "agent": "sourcing", "tools": ["firecrawl.search"], "depends_on": [1], "requires_approval": False},
            {"title": "Compliance and risk review", "objective": "Review supplier documentation and risk", "agent": "compliance", "tools": ["compliance.check", "risk.assess"], "depends_on": [1], "requires_approval": False},
            {"title": "Negotiate with selected supplier", "objective": "Contact supplier and negotiate terms", "agent": "negotiation", "tools": ["elevenlabs.call"], "depends_on": [2, 3], "requires_approval": False},
            {"title": "Prepare decision report", "objective": "Summarize recommendation and approvals", "agent": "risk", "tools": [], "depends_on": [4], "requires_approval": True},
        ]