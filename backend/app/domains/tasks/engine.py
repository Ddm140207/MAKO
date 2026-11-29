from __future__ import annotations
import uuid
from typing import Any
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.tasks import Task, TaskStatus, TaskExecution, ToolInvocation
from app.schemas.tasks import TaskCreate
from app.domains.intelligence.gateway import LLMGateway
from app.core.events import broker


class TaskEngine:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.llm = LLMGateway()

    async def create_task(self, data: TaskCreate) -> Task:
        task = Task(
            workspace_id=data.workspace_id,
            parent_task_id=data.parent_task_id,
            operation_id=data.operation_id,
            title=data.title,
            objective=data.objective,
            instructions=data.instructions,
            assigned_agent=data.assigned_agent,
            dependencies=data.dependencies,
            tool_permissions=data.tool_permissions,
            requires_approval=data.requires_approval,
            status=TaskStatus.pending,
        )
        self.db.add(task)
        await self.db.commit()
        await self.db.refresh(task)
        await broker.publish(str(task.workspace_id), "task.created", {"task_id": str(task.id), "title": task.title, "status": task.status.value})
        return task

    async def get(self, task_id: uuid.UUID) -> Task | None:
        return await self.db.get(Task, task_id)

    async def list_by_workspace(self, workspace_id: uuid.UUID) -> list[Task]:
        res = await self.db.execute(select(Task).where(Task.workspace_id == workspace_id).order_by(Task.created_at.desc()))
        return list(res.scalars().all())

    async def update_status(self, task_id: uuid.UUID, status: TaskStatus, output_data: dict | None = None, error: str | None = None) -> Task | None:
        task = await self.get(task_id)
        if not task:
            return None
        task.status = status
        if output_data is not None:
            task.output_data = output_data
        if error is not None:
            task.error = error
        task.updated_at = task.updated_at  # touch
        await self.db.commit()
        await self.db.refresh(task)
        await broker.publish(str(task.workspace_id), "task.updated", {"task_id": str(task.id), "status": task.status.value, "output_data": task.output_data})
        return task

    async def record_execution(self, task_id: uuid.UUID, agent: str | None, status: str, result: dict | None = None, error: str | None = None) -> TaskExecution:
        ex = TaskExecution(task_id=task_id, agent=agent, status=status, result=result or {}, error=error)
        self.db.add(ex)
        await self.db.commit()
        await self.db.refresh(ex)
        return ex

    async def record_tool_invocation(self, task_id: uuid.UUID | None, tool_name: str, input_data: dict, output_data: dict, status: str) -> ToolInvocation:
        inv = ToolInvocation(task_id=task_id, tool_name=tool_name, input_data=input_data, output_data=output_data, status=status)
        self.db.add(inv)
        await self.db.commit()
        await self.db.refresh(inv)
        return inv

    async def decompose_objective(self, workspace_id: uuid.UUID, objective: str, operation_id: uuid.UUID | None = None) -> list[Task]:
        """Chief Agent: plan objective into tasks. Uses LLM if configured else deterministic."""
        plan = None
        if self.llm.configured:
            try:
                from app.domains.agents.graph import ChiefAgentGraph
                plan = await ChiefAgentGraph(self.llm).run(objective)
            except Exception:
                plan = None
        if not plan:
            plan = await self._plan(objective)
        created = []
        for step in plan:
            t = await self.create_task(TaskCreate(
                workspace_id=workspace_id,
                title=step["title"],
                objective=step["objective"],
                assigned_agent=step.get("agent"),
                tool_permissions=step.get("tools", []),
                operation_id=operation_id,
                requires_approval=step.get("requires_approval", False),
            ))
            created.append(t)
        # wire dependencies based on step indices
        for idx, step in enumerate(plan):
            deps = []
            for d in step.get("depends_on", []):
                try:
                    di = int(d)
                except (TypeError, ValueError):
                    continue
                if 0 <= di < len(created):
                    deps.append(created[di].id)
            if deps:
                task = created[idx]
                task.dependencies = [str(d) for d in deps]
                self.db.add(task)
        await self.db.commit()
        for t in created:
            await self.db.refresh(t)
        return created

    async def _plan(self, objective: str) -> list[dict[str, Any]]:
        if self.llm.configured:
            res = await self.llm.complete(
                prompt=f"Decompose this business objective into 4-8 concrete tasks. Objective: {objective}\n"
                       "Return JSON array of objects with keys: title, objective, agent, tools (list of tool names). "
                       "Agents: research, sourcing, negotiation, compliance, logistics, settlement, risk. "
                       "Tools available: firecrawl.search, firecrawl.scrape, elevenlabs.call, solana.usdc_balance. "
                       "Only output JSON.",
                system="You are MAKO Chief Agent. Output only valid JSON.",
            )
            text = res.get("text")
            if text:
                import json, re
                m = re.search(r"\[.*\]", text, re.S)
                if m:
                    try:
                        arr = json.loads(m.group(0))
                        if isinstance(arr, list) and arr:
                            return [{"title": a.get("title", "Task"), "objective": a.get("objective", objective),
                                     "agent": a.get("agent"), "tools": a.get("tools", []), "depends_on": a.get("depends_on", [])} for a in arr]
                    except Exception:
                        pass
        # deterministic fallback plan for procurement-style objectives
        return [
            {"title": "Interpret and scope the objective", "objective": f"Clarify requirements for: {objective}", "agent": "research", "tools": [], "depends_on": []},
            {"title": "Research market and suppliers", "objective": f"Discover suppliers and market data for: {objective}", "agent": "research", "tools": ["firecrawl.search", "firecrawl.scrape"], "depends_on": [0]},
            {"title": "Source and compare offers", "objective": "Collect and compare supplier offers", "agent": "sourcing", "tools": ["firecrawl.search"], "depends_on": [1]},
            {"title": "Compliance and risk review", "objective": "Review supplier documentation and risk", "agent": "compliance", "tools": ["compliance.check", "risk.assess"], "depends_on": [1]},
            {"title": "Negotiate with selected supplier", "objective": "Contact supplier and negotiate terms", "agent": "negotiation", "tools": ["elevenlabs.call"], "depends_on": [2, 3]},
            {"title": "Prepare decision report", "objective": "Summarize recommendation and approvals", "agent": "risk", "tools": [], "depends_on": [4], "requires_approval": True},
        ]