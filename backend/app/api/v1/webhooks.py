from fastapi import APIRouter, Request, HTTPException, Header, BackgroundTasks
import hmac, hashlib, json, uuid
from datetime import datetime, timezone
from app.core.config import get_settings
from app.db.session import SessionLocal
from app.models.communication import CallSession, CallStatus
from sqlalchemy import select

router = APIRouter(prefix="/webhooks", tags=["webhooks"])


def verify_signature(secret: str, body: bytes, signature: str | None) -> bool:
    if not secret:
        return True  # dev mode; production must set WEBHOOK_SECRET
    if not signature:
        return False
    expected = hmac.new(secret.encode(), body, hashlib.sha256).hexdigest()
    sig = signature.split("=", 1)[-1] if "=" in signature else signature
    return hmac.compare_digest(sig, expected)


def _parse_dt(v):
    if not v:
        return None
    try:
        return datetime.fromisoformat(str(v).replace("Z", "+00:00"))
    except Exception:
        return None


async def _process_completed(conversation_id: str, data: dict):
    try:
        async with SessionLocal() as db:
            res = await db.execute(select(CallSession).where(CallSession.elevenlabs_conversation_id == conversation_id))
            call = res.scalar_one_or_none()
            if call is None:
                call = CallSession(
                    workspace_id=None,
                    to_number="",
                    agent_name="MAKO",
                    elevenlabs_conversation_id=conversation_id,
                )
                db.add(call)

            meta = data.get("metadata") or {}
            phone_call = meta.get("phone_call") or {}
            call.agent_id = data.get("agent_id") or call.agent_id
            call.phone_number_id = phone_call.get("phone_number_id") or call.phone_number_id
            call.direction = phone_call.get("direction") or call.direction or "outbound"
            call.caller_number = phone_call.get("external_number") or call.caller_number
            call.recipient_number = phone_call.get("to_number") or call.recipient_number
            call.to_number = call.to_number or (call.recipient_number or "")
            # associate with supplier/workspace by phone number
            caller = call.caller_number
            try:
                from app.models.procurement import Supplier
                if caller:
                    res = await db.execute(select(Supplier).where(Supplier.contact_phone == caller))
                    sup = res.scalar_one_or_none()
                    if sup:
                        call.supplier_id = sup.id
                        call.workspace_id = sup.workspace_id
            except Exception:
                pass
            call.status = CallStatus.completed
            st = meta.get("start_time_unix_secs")
            if st:
                call.started_at = datetime.fromtimestamp(st, tz=timezone.utc)
            et = meta.get("end_time_unix_secs")
            if et:
                call.ended_at = datetime.fromtimestamp(et, tz=timezone.utc)
            call.duration_seconds = meta.get("duration_seconds") or call.duration_seconds

            transcript = data.get("transcript")
            if isinstance(transcript, list):
                lines = []
                for t in transcript:
                    role = t.get("role", "")
                    msg = t.get("message", "")
                    lines.append(f"{role}: {msg}")
                call.transcript = "\n".join(lines)
            elif isinstance(transcript, str):
                call.transcript = transcript

            analysis = data.get("analysis") or {}
            call.call_summary = analysis.get("transcript_summary") or call.call_summary
            extracted = analysis.get("data_collection_results") or {}
            if extracted:
                call.extracted_data = extracted
            call.structured_result = {
                "call_successful": analysis.get("call_successful"),
                "evaluation": analysis.get("evaluation_criteria_results"),
            }

            await db.commit()
    except Exception as e:
        import traceback; traceback.print_exc()
        print(f"[webhook] processing failed for {conversation_id}: {type(e).__name__}: {e}")


@router.post("/elevenlabs")
async def elevenlabs_webhook(request: Request, background_tasks: BackgroundTasks, x_webhook_signature: str | None = Header(default=None, alias="X-Webhook-Signature")):
    settings = get_settings()
    raw = await request.body()
    if not verify_signature(settings.WEBHOOK_SECRET, raw, x_webhook_signature):
        raise HTTPException(401, "invalid signature")
    try:
        body = json.loads(raw or b"{}")
    except Exception:
        raise HTTPException(400, "invalid json")

    event_type = body.get("type")
    data = body.get("data") or {}

    conversation_id = data.get("conversation_id")
    if not conversation_id:
        return {"received": True, "type": event_type, "note": "no conversation_id"}

    if event_type == "post_call_transcription":
        background_tasks.add_task(_process_completed, conversation_id, data)
        return {"received": True, "type": event_type, "conversation_id": conversation_id}

    if event_type == "post_call_audio":
        try:
            async with SessionLocal() as db:
                res = await db.execute(select(CallSession).where(CallSession.elevenlabs_conversation_id == conversation_id))
                call = res.scalar_one_or_none()
                if call is not None:
                    call.recording_reference = data.get("audio_url") or call.recording_reference
                    await db.commit()
        except Exception as e:
            print(f"[webhook] audio handling failed: {type(e).__name__}")
        return {"received": True, "type": event_type, "conversation_id": conversation_id}

    if event_type == "call_initiation_failure":
        try:
            async with SessionLocal() as db:
                res = await db.execute(select(CallSession).where(CallSession.elevenlabs_conversation_id == conversation_id))
                call = res.scalar_one_or_none()
                if call is None:
                    call = CallSession(
                        workspace_id=None,
                        to_number="",
                        agent_name="MAKO",
                        elevenlabs_conversation_id=conversation_id,
                    )
                    db.add(call)
                call.status = CallStatus.failed
                call.failure_reason = data.get("failure_reason") or data.get("error") or "call initiation failed"
                await db.commit()
        except Exception as e:
            print(f"[webhook] failure handling failed: {type(e).__name__}")
        return {"received": True, "type": event_type, "conversation_id": conversation_id}

    return {"received": True, "type": event_type, "note": "unhandled event type"}


@router.post("/elevenlabs/client-data")
async def elevenlabs_client_data(request: Request, x_webhook_signature: str | None = Header(default=None, alias="X-Webhook-Signature")):
    """Client data webhook: called when a call starts. Returns supplier/context data to the agent."""
    settings = get_settings()
    raw = await request.body()
    if not verify_signature(settings.WEBHOOK_SECRET, raw, x_webhook_signature):
        raise HTTPException(401, "invalid signature")
    try:
        body = json.loads(raw or b"{}")
    except Exception:
        raise HTTPException(400, "invalid json")

    data = body.get("data") or body
    conversation_id = data.get("conversation_id") or body.get("conversation_id")
    caller_number = data.get("caller_id") or data.get("caller_number") or data.get("from_number") or body.get("caller_id")
    called_number = data.get("called_number") or data.get("to_number") or data.get("recipient_number") or body.get("called_number")
    agent_id = data.get("agent_id") or body.get("agent_id")

    # look up supplier by phone number
    supplier_name = None
    supplier_context = None
    workspace_id = None
    supplier_id = None
    try:
        from app.models.procurement import Supplier
        async with SessionLocal() as db:
            if caller_number:
                res = await db.execute(select(Supplier).where(Supplier.contact_phone == caller_number))
                sup = res.scalar_one_or_none()
                if sup:
                    supplier_name = sup.name
                    supplier_context = f"Supplier: {sup.name}, country: {sup.country}"
                    workspace_id = sup.workspace_id
                    supplier_id = sup.id
    except Exception:
        pass

    # upsert a queued/in-progress call record
    try:
        async with SessionLocal() as db:
            if conversation_id:
                res = await db.execute(select(CallSession).where(CallSession.elevenlabs_conversation_id == conversation_id))
                call = res.scalar_one_or_none()
                if call is None:
                    call = CallSession(
                        workspace_id=workspace_id,
                        to_number=called_number or "",
                        from_number=caller_number,
                        caller_number=caller_number,
                        recipient_number=called_number,
                        agent_name="MAKO",
                        agent_id=agent_id,
                        elevenlabs_conversation_id=conversation_id,
                        supplier_id=supplier_id,
                        direction="inbound" if caller_number and called_number and caller_number != called_number else "outbound",
                        status=CallStatus.in_progress,
                    )
                    db.add(call)
                else:
                    call.caller_number = caller_number or call.caller_number
                    call.recipient_number = called_number or call.recipient_number
                    call.supplier_id = supplier_id or call.supplier_id
                    call.workspace_id = workspace_id or call.workspace_id
                await db.commit()
    except Exception as e:
        print(f"[client-data] upsert failed: {type(e).__name__}")

    return {
        "dynamic_variables": {
            "supplier_name": supplier_name or "",
            "supplier_context": supplier_context or "",
            "caller_number": caller_number or "",
        },
    }