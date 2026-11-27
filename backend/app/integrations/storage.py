from __future__ import annotations
import os
import uuid
from typing import Any
from app.core.config import get_settings


class StorageAdapter:
    def __init__(self):
        self.settings = get_settings()
        self.local_root = os.path.join(os.getcwd(), "storage")
        os.makedirs(self.local_root, exist_ok=True)

    @property
    def s3_configured(self) -> bool:
        return bool(os.getenv("AWS_ACCESS_KEY_ID") and os.getenv("S3_BUCKET"))

    def status(self) -> dict[str, Any]:
        return {"provider": "s3" if self.s3_configured else "local", "root": self.local_root}

    def save(self, filename: str, data: bytes) -> dict[str, Any]:
        if self.s3_configured:
            import boto3
            bucket = os.getenv("S3_BUCKET")
            key = f"mako/{uuid.uuid4()}-{filename}"
            s3 = boto3.client("s3")
            s3.put_object(Bucket=bucket, Key=key, Body=data)
            return {"provider": "s3", "key": key, "url": f"s3://{bucket}/{key}"}
        path = os.path.join(self.local_root, f"{uuid.uuid4()}-{filename}")
        with open(path, "wb") as f:
            f.write(data)
        return {"provider": "local", "path": path}

    def load(self, path: str) -> bytes | None:
        if path.startswith("s3://"):
            if not self.s3_configured:
                return None
            import boto3
            _, _, bucket, key = path.split("/", 3)
            s3 = boto3.client("s3")
            obj = s3.get_object(Bucket=bucket, Key=key)
            return obj["Body"].read()
        if os.path.exists(path):
            with open(path, "rb") as f:
                return f.read()
        return None