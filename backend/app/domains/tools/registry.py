from __future__ import annotations
from typing import Any, Callable, Awaitable
from dataclasses import dataclass, field


@dataclass
class ToolSpec:
    name: str
    description: str
    required_permissions: list[str] = field(default_factory=list)
    timeout: int = 30
    handler: Callable[[dict], Awaitable[dict]] | None = None


class ToolRegistry:
    def __init__(self):
        self._tools: dict[str, ToolSpec] = {}

    def register(self, spec: ToolSpec):
        self._tools[spec.name] = spec

    def get(self, name: str) -> ToolSpec | None:
        return self._tools.get(name)

    def list(self) -> list[dict[str, Any]]:
        return [{"name": t.name, "description": t.description, "required_permissions": t.required_permissions} for t in self._tools.values()]

    def has(self, name: str) -> bool:
        return name in self._tools

    async def invoke(self, name: str, input_data: dict, permissions: list[str] | None = None) -> dict[str, Any]:
        spec = self.get(name)
        if not spec:
            return {"ok": False, "error": f"unknown tool {name}"}
        if spec.required_permissions:
            perms = set(permissions or [])
            granted = name in perms or set(spec.required_permissions).issubset(perms)
            if not granted:
                return {"ok": False, "error": "permission denied", "required": spec.required_permissions}
        if spec.handler is None:
            return {"ok": False, "error": f"tool {name} has no handler"}
        try:
            return await spec.handler(input_data)
        except Exception as e:
            return {"ok": False, "error": str(e)}


registry = ToolRegistry()