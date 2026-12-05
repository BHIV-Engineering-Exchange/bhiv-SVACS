"""bucket_client.py - Writes vision-runtime artifacts to the governed Bucket service.

Configuration is read from environment variables, nothing is hardcoded:

    BUCKET_BASE_URL        Base URL of the Bucket service.
                           Default: http://163.128.209.18:8012 (Bucket VM)
    BUCKET_INTEGRATION_ID  Integration ID issued for SVACS by the Bucket owner.
    BUCKET_REQUESTER_ID    Requester ID issued for SVACS by the Bucket owner.
    BUCKET_TIMEOUT_SECONDS Request timeout in seconds. Default: 15

Writes and reads use the governed contract endpoints published in the Bucket
OpenAPI specification:

    POST /bucket/artifacts/write   body: requester_id, integration_id, artifact
    POST /bucket/artifacts/read    body: requester_id, integration_id, artifact_id
    POST /bucket/artifacts/query   body: requester_id, integration_id, filters
    GET  /bucket/chain-state       current chain state (last hash, count)
    GET  /health                   service health

The artifact is the ArtifactEnvelope defined by the specification:
artifact_id, trace_id, timestamp_utc, schema_version, source_module_id,
artifact_type, parent_hash (optional) and payload. The Bucket computes the
stored hash on the server side. The hash computed here is only a local
reference value returned to the caller.

Every function in this module is non-fatal. If the Bucket is unreachable, the
IDs are not configured, or the Bucket rejects the request, the function returns
a dictionary with success set to False and never raises, so the vision pipeline
keeps working.
"""

import hashlib
import json
import logging
import os
import uuid
from datetime import datetime, timezone
from typing import Optional

import requests

logger = logging.getLogger(__name__)

DEFAULT_BUCKET_BASE_URL = "http://163.128.209.18:8012"

SOURCE_MODULE_ID = "vision_runtime_backend"
SCHEMA_VERSION = "1.0.0"


def _base_url() -> str:
    return os.getenv("BUCKET_BASE_URL", DEFAULT_BUCKET_BASE_URL).strip().rstrip("/")


def _timeout() -> float:
    try:
        return float(os.getenv("BUCKET_TIMEOUT_SECONDS", "15"))
    except ValueError:
        return 15.0


def _identity() -> Optional[dict]:
    """Return requester_id and integration_id, or None if either is missing."""
    requester_id = os.getenv("BUCKET_REQUESTER_ID", "").strip()
    integration_id = os.getenv("BUCKET_INTEGRATION_ID", "").strip()
    if not requester_id or not integration_id:
        return None
    return {"requester_id": requester_id, "integration_id": integration_id}


def _not_configured() -> dict:
    return {
        "success": False,
        "reason": "BUCKET_REQUESTER_ID and BUCKET_INTEGRATION_ID are not set",
    }


def _compute_hash(payload: dict) -> str:
    serialized = json.dumps(payload, sort_keys=True, ensure_ascii=False)
    return hashlib.sha256(serialized.encode("utf-8")).hexdigest()


def check_bucket_health() -> dict:
    """GET /health. Returns the parsed response or a failure dictionary."""
    try:
        r = requests.get(f"{_base_url()}/health", timeout=_timeout())
        if r.status_code == 200:
            return {"success": True, "health": r.json()}
        return {"success": False, "reason": f"HTTP {r.status_code}"}
    except Exception as exc:
        return {"success": False, "reason": str(exc)}


def _get_latest_hash() -> Optional[str]:
    try:
        r = requests.get(f"{_base_url()}/bucket/chain-state", timeout=_timeout())
        if r.status_code == 200:
            body = r.json()
            chain = body.get("chain_state", body)
            return chain.get("last_hash")
        return None
    except Exception as exc:
        logger.warning("Bucket chain-state lookup failed (non-fatal): %s", exc)
        return None


def write_vision_artifact(trace_id: str, artifact_type: str, payload: dict) -> dict:
    """Write one vision-runtime artifact through the governed write endpoint.

    Args:
        trace_id: the replay_id / trace identifier for this detection event.
        artifact_type: e.g. "vision_detection".
        payload: the event data to store.
    """
    try:
        identity = _identity()
        if identity is None:
            return _not_configured()

        artifact_id = str(uuid.uuid4())
        envelope = {
            "artifact_id": artifact_id,
            "trace_id": trace_id,
            "timestamp_utc": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
            "schema_version": SCHEMA_VERSION,
            "source_module_id": SOURCE_MODULE_ID,
            "artifact_type": artifact_type,
            "parent_hash": _get_latest_hash(),
            "payload": payload,
        }
        hash_sent = _compute_hash(envelope)

        body = {
            "requester_id": identity["requester_id"],
            "integration_id": identity["integration_id"],
            "artifact": envelope,
        }

        r = requests.post(
            f"{_base_url()}/bucket/artifacts/write",
            json=body,
            headers={"Content-Type": "application/json"},
            timeout=_timeout(),
        )

        if r.status_code in (200, 201):
            response = r.json()
            return {
                "success": True,
                "artifact_id": response.get("artifact_id", artifact_id),
                "hash_sent": hash_sent,
                "stored": True,
            }

        return {
            "success": False,
            "reason": f"HTTP {r.status_code}",
            "body": r.text[:300],
        }

    except Exception as exc:
        return {"success": False, "reason": str(exc)}


def read_vision_artifact(artifact_id: str) -> dict:
    """Read one artifact back through the governed read endpoint."""
    try:
        identity = _identity()
        if identity is None:
            return _not_configured()

        body = {**identity, "artifact_id": artifact_id}
        r = requests.post(
            f"{_base_url()}/bucket/artifacts/read",
            json=body,
            headers={"Content-Type": "application/json"},
            timeout=_timeout(),
        )
        if r.status_code == 200:
            return {"success": True, "artifact": r.json()}
        return {
            "success": False,
            "reason": f"HTTP {r.status_code}",
            "body": r.text[:300],
        }
    except Exception as exc:
        return {"success": False, "reason": str(exc)}


def query_vision_artifacts(
    limit: int = 100,
    offset: int = 0,
    artifact_type: Optional[str] = None,
) -> dict:
    """List artifacts written by this module through the governed query endpoint."""
    try:
        identity = _identity()
        if identity is None:
            return _not_configured()

        body = {
            **identity,
            "limit": limit,
            "offset": offset,
            "source_module_id": SOURCE_MODULE_ID,
        }
        if artifact_type:
            body["artifact_type"] = artifact_type

        r = requests.post(
            f"{_base_url()}/bucket/artifacts/query",
            json=body,
            headers={"Content-Type": "application/json"},
            timeout=_timeout(),
        )
        if r.status_code == 200:
            return {"success": True, "result": r.json()}
        return {
            "success": False,
            "reason": f"HTTP {r.status_code}",
            "body": r.text[:300],
        }
    except Exception as exc:
        return {"success": False, "reason": str(exc)}


bucket_client = None  # module itself is used directly via write_vision_artifact()
