from __future__ import annotations
import uuid
from typing import Any
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.tasks import Task, TaskStatus
from app.domains.tools.registry import registry
from app.domains.tasks.engine import TaskEngine
from app.db.session import SessionLocal
from app.services.audit import record_audit
from app.services.notifications import notify
from app.core.events import broker


def _tool_failed(res: Any) -> bool:
    if not isinstance(res, dict):
        return True
    if res.get("configured") is False:
        # integración sin key (p. ej. CI): modo degradado, no cuenta como falla
        return False
    return res.get("ok") is False or bool(res.get("error"))


def _normalize_website(url: str) -> str:
    return url.strip().rstrip("/").lower()


async def _persist_firecrawl_suppliers(db: AsyncSession, workspace_id: uuid.UUID, results: list) -> None:
    from sqlalchemy import select
    from app.models.procurement import Supplier

    existing_rows = await db.execute(
        select(Supplier.website).where(Supplier.workspace_id == workspace_id, Supplier.website.is_not(None))
    )
    existing = {_normalize_website(w) for w in existing_rows.scalars().all() if w}
    seen: set[str] = set()
    added = False
    for item in results:
        if not isinstance(item, dict):
            continue
        website = item.get("url")
        if not website or not isinstance(website, str):
            continue
        key = _normalize_website(website)
        if not key or key in existing or key in seen:
            continue
        name = (item.get("title") or website).strip()[:255]
        if not name:
            continue
        db.add(Supplier(
            workspace_id=workspace_id,
            name=name,
            website=website[:500],
            notes=item.get("description") or None,
            source="firecrawl",
        ))
        seen.add(key)
        added = True
    if added:
        await db.commit()


class AgentRuntime:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.engine = TaskEngine(db)

    async def execute_task(self, task_id: uuid.UUID, permissions: list[str] | None = None) -> dict[str, Any]:
        async with SessionLocal() as db:
            engine = TaskEngine(db)
            task = await engine.get(task_id)
            if not task:
                return {"ok": False, "error": "task not found"}
            await engine.update_status(task_id, TaskStatus.running)
            await engine.record_execution(task_id, task.assigned_agent, "running")
            perms = permissions or task.tool_permissions or []
            if task.requires_approval:
                await engine.update_status(task_id, TaskStatus.approval_required)
                from app.models.approvals import Approval
                ap = Approval(workspace_id=task.workspace_id, task_id=task.id, requested_by=task.assigned_agent or "agent", status="pending", reason=task.objective)
                db.add(ap)
                await db.commit()
                await broker.publish(str(task.workspace_id), "approval.required", {"task_id": str(task.id), "approval_id": str(ap.id)})
                await notify(db, task.workspace_id, "approval", "Approval required", task.objective)
                await record_audit(db, task.workspace_id, task.assigned_agent or "agent", "approval.requested", str(ap.id), {"task": str(task.id)})
                return {"ok": True, "task_id": str(task_id), "status": "approval_required", "approval_id": str(ap.id)}
            if not task.tool_permissions:
                out = {"summary": f"Task '{task.title}' completed by {task.assigned_agent or 'agent'}", "status": "done"}
                await engine.update_status(task_id, TaskStatus.completed, output_data=out)
                await engine.record_execution(task_id, task.assigned_agent, "completed", result=out)
                return {"ok": True, "task_id": str(task_id), "output": out}
            results = []
            found_urls: list[str] = []
            for tool in task.tool_permissions:
                inp = {"query": task.objective, "objective": task.objective, "workspace_id": str(task.workspace_id)}
                if tool == "firecrawl.search":
                    inp["query"] = f"{task.objective} proveedor mayorista"
                if tool == "firecrawl.scrape" and found_urls:
                    parts = []
                    for url in found_urls[:3]:
                        part_inp = {**inp, "url": url}
                        part = await registry.invoke(tool, part_inp, permissions=perms)
                        parts.append(part)
                    res = {"results": parts}
                    if all(_tool_failed(p) for p in parts):
                        res["error"] = "all scrapes failed"
                    await engine.record_tool_invocation(task_id, tool, {**inp, "urls": found_urls[:3]}, res, "error" if _tool_failed(res) else "ok")
                elif tool == "firecrawl.scrape":
                    res = {"ok": True, "skipped": True, "reason": "no URLs from search"}
                    await engine.record_tool_invocation(task_id, tool, inp, res, "skipped")
                else:
                    res = await registry.invoke(tool, inp, permissions=perms)
                    await engine.record_tool_invocation(task_id, tool, inp, res, "error" if _tool_failed(res) else "ok")
                if tool == "firecrawl.search" and not _tool_failed(res):
                    found_urls = [
                        item.get("url")
                        for item in (res.get("results") or [])
                        if isinstance(item, dict) and item.get("url")
                    ]
                    await _persist_firecrawl_suppliers(db, task.workspace_id, res.get("results") or [])
                results.append({"tool": tool, "result": res})
            out = {"summary": f"Executed {len(results)} tools", "results": results}
            if results and all(_tool_failed(item["result"]) for item in results):
                error = "; ".join(
                    str(item["result"].get("error") or f"{item['tool']} failed")
                    for item in results
                )
                await engine.update_status(task_id, TaskStatus.failed, output_data=out, error=error)
                await engine.record_execution(task_id, task.assigned_agent, "failed", result=out, error=error)
                return {"ok": False, "task_id": str(task_id), "output": out, "error": error}
            await engine.update_status(task_id, TaskStatus.completed, output_data=out)
            await engine.record_execution(task_id, task.assigned_agent, "completed", result=out)
            return {"ok": True, "task_id": str(task_id), "output": out}

    async def run_operation_plan(self, workspace_id: uuid.UUID, objective: str, plan_only: bool = False) -> dict[str, Any]:
        from app.models.operations import Operation, OperationStatus
        op = Operation(workspace_id=workspace_id, title=objective[:200], objective=objective, status=OperationStatus.active)
        self.db.add(op)
        await self.db.commit()
        await self.db.refresh(op)
        await broker.publish(str(workspace_id), "operation.created", {"operation_id": str(op.id), "objective": objective})
        await notify(self.db, workspace_id, "operation", "Operation started", objective)
        # Attempt durable Temporal orchestration; fall back to in-process execution.
        try:
            from app.temporal.client import start_operation_workflow
            wf = await start_operation_workflow(str(workspace_id), objective, str(op.id))
            if wf.get("mode") == "temporal":
                await record_audit(self.db, workspace_id, "system", "operation.started_temporal", str(op.id), {"workflow_id": wf.get("workflow_id")})
                return {"operation_id": str(op.id), "mode": "temporal", "workflow_id": wf.get("workflow_id"), "tasks": []}
        except Exception:
            pass
        tasks = await self.engine.decompose_objective(workspace_id, objective, operation_id=op.id)
        if plan_only:
            op.status = OperationStatus.active
            await self.db.commit()
            return {"operation_id": str(op.id), "mode": "plan", "tasks": [{"id": str(t.id), "title": t.title, "status": t.status.value} for t in tasks], "executed": False}
        # execute respecting task dependencies, parallelizing ready tasks
        import asyncio
        exec_results = [None] * len(tasks)
        done_ids: set = set()
        remaining = list(tasks)
        while remaining:
            ready = [t for t in remaining if all(uuid.UUID(str(dep)) in done_ids for dep in (t.dependencies or []))]
            if not ready:
                # deadlock: run remaining sequentially
                ready = [remaining[0]]
            remaining = [t for t in remaining if t not in ready]
            batch = await asyncio.gather(*[self.execute_task(t.id, permissions=t.tool_permissions) for t in ready])
            for t, r in zip(ready, batch):
                exec_results[tasks.index(t)] = r
                done_ids.add(t.id)
        op.status = OperationStatus.completed
        await self.db.commit()
        await broker.publish(str(workspace_id), "operation.completed", {"operation_id": str(op.id), "status": op.status.value})
        await notify(self.db, workspace_id, "operation", "Operation completed", f"{objective} ({op.status.value})")
        try:
            from app.domains.knowledge.service import sync_workspace
            await sync_workspace(self.db, workspace_id)
        except Exception:
            pass
        return {"operation_id": str(op.id), "tasks": [str(t.id) for t in tasks], "results": exec_results}