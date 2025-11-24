import json
import os
import time
from typing import Any, Dict, List, Optional, Tuple

try:
    import boto3  # type: ignore
    from botocore.exceptions import BotoCoreError, ClientError  # type: ignore
except Exception:  # pragma: no cover
    boto3 = None
    BotoCoreError = ClientError = Exception

import pg8000  # type: ignore
try:  # pragma: no cover
    import psycopg2  # type: ignore
except Exception:  # pragma: no cover
    psycopg2 = None


def _parse_body(event: Dict[str, Any]) -> Dict[str, Any]:
    body = event.get("body") if isinstance(event, dict) else None
    if body is None:
        return event if isinstance(event, dict) else {}
    if isinstance(body, dict):
        return body
    try:
        return json.loads(body)
    except Exception:
        return {}


def _normalize_status(value: str) -> Optional[str]:
    if not isinstance(value, str):
        return None
    v = value.strip().lower()
    mapping = {
        "concluida": "concluida",
        "concluída": "concluida",
        "completed": "concluida",
        "cancelada": "cancelada",
        "canceled": "cancelada",
        "cancelado": "cancelada",
    }
    return mapping.get(v, None)


def _validate_payload(payload: Dict[str, Any]) -> Tuple[Optional[int], Optional[str], Optional[str]]:
    # required: user_id; required: status (Concluida | Cancelada); optional: event_name
    raw_user = payload.get("user_id") if isinstance(payload, dict) else None
    if raw_user is None and isinstance(payload, dict):
        raw_user = payload.get("id_user")
    user_id: Optional[int] = None
    if isinstance(raw_user, int):
        user_id = raw_user
    elif isinstance(raw_user, str) and raw_user.strip().isdigit():
        try:
            user_id = int(raw_user.strip())
        except Exception:
            user_id = None

    status_raw = payload.get("status") if isinstance(payload, dict) else None
    normalized = _normalize_status(status_raw) if status_raw is not None else None

    event_name = None
    if isinstance(payload, dict):
        event_name = payload.get("event_name") or payload.get("nome_evento") or payload.get("eventName")
        if isinstance(event_name, str):
            event_name = event_name.strip() or None
        else:
            event_name = None

    return user_id, normalized, event_name


def _db_connect_postgres():  # pragma: no cover
    host = os.environ.get("RDS_HOST")
    port = int(os.environ.get("RDS_PORT", "5432"))
    database = os.environ.get("RDS_DB")
    user = os.environ.get("RDS_USER")
    password = os.environ.get("RDS_PASSWORD")
    if not (host and user and password and database):
        return None, "Missing RDS env vars or credentials"

    try:
        conn = pg8000.connect(user=user, password=password, host=host, port=port, database=database)
        return conn, None
    except Exception as e:
        last_err = f"pg8000 connect error: {e}"

    if psycopg2:
        try:
            conn = psycopg2.connect(user=user, password=password, host=host, port=port, dbname=database)
            return conn, None
        except Exception as e:
            return None, f"{last_err}; psycopg2 connect error: {e}"

    return None, f"{last_err}; no psycopg2 available"


def _update_user_stage_rds(user_id: int, new_stage: str) -> Dict[str, Any]:
    conn, err = _db_connect_postgres()
    if not conn:
        raise RuntimeError(err or "RDS connection error")
    try:  # pragma: no cover
        cur = conn.cursor()
        try:
            cur.execute(
                """
                UPDATE users
                SET stage = %s
                WHERE id = %s
                RETURNING id, stage
                """,
                (new_stage, user_id),
            )
            row = cur.fetchone()
            conn.commit()
            if not row:
                raise ValueError("user_not_found")
            return {"user_id": row[0], "stage": row[1], "table": "users"}
        except Exception:
            conn.rollback()
            cur.execute(
                """
                CREATE TABLE IF NOT EXISTS user_stage (
                  user_id INTEGER PRIMARY KEY,
                  stage VARCHAR(64) NOT NULL,
                  updated_at BIGINT NOT NULL,
                  event_id VARCHAR(255)
                )
                """,
            )
            now_ts = int(time.time())
            cur.execute(
                """
                INSERT INTO user_stage (user_id, stage, updated_at)
                VALUES (%s, %s, %s)
                ON CONFLICT (user_id)
                DO UPDATE SET stage = EXCLUDED.stage, updated_at = EXCLUDED.updated_at
                RETURNING user_id, stage, updated_at
                """,
                (user_id, new_stage, now_ts),
            )
            row = cur.fetchone()
            conn.commit()
            return {"user_id": row[0], "stage": row[1], "updated_at": row[2], "table": "user_stage"}
    finally:
        try:
            conn.close()
        except Exception:
            pass


def _dynamo():
    if not boto3:
        raise RuntimeError("boto3 not available")
    return boto3.resource("dynamodb")


def _find_event_locks(limit: int = 3, event_name: Optional[str] = None) -> List[Dict[str, Any]]:
    """Busca até N locks 'pending' por evento (sem vínculo com usuário)."""
    table_name = os.environ.get("TICKETS_LOCKING_TABLE_NAME")
    if not table_name:
        return []
    if not event_name:
        return []
    dynamodb = _dynamo()
    table = dynamodb.Table(table_name)

    items: List[Dict[str, Any]] = []
    try:
        from boto3.dynamodb.conditions import Key  # type: ignore
        resp = table.query(
            IndexName="status_index",
            KeyConditionExpression=Key("event_name").eq(event_name) & Key("ticket_status").eq("pending"),
            Limit=limit,
        )
        items = resp.get("Items", [])[:limit]
    except Exception:
        # Como fallback, um scan poderia ser adicionado se necessário
        pass
    return items[:limit]


def _delete_locks(items: List[Dict[str, Any]]) -> int:
    table_name = os.environ.get("TICKETS_LOCKING_TABLE_NAME")
    if not table_name or not items:
        return 0
    dynamodb = _dynamo()
    table = dynamodb.Table(table_name)
    deleted = 0
    for it in items:
        key = {"ticket_id": it.get("ticket_id")}
        if not key["ticket_id"]:
            continue
        table.delete_item(Key=key)
        deleted += 1
    return deleted


def _allocate_tickets_rds(event_name: str, user_id: int, count: int = 3) -> Dict[str, Any]:
    conn, err = _db_connect_postgres()
    if not conn:
        raise RuntimeError(err or "RDS connection error")
    try:
        cur = conn.cursor()
        # Try row-level locking selection first
        try:
            cur.execute(
                (
                    "SELECT id FROM tickets "
                    "WHERE event = %s AND (id_user_associado IS NULL OR id_user_associado = 0) "
                    "AND LOWER(COALESCE(status,'')) IN ('disponível','disponivel','available') "
                    "FOR UPDATE SKIP LOCKED LIMIT %s"
                ),
                (event_name, count),
            )
            rows = cur.fetchall() or []
            ids = [int(r[0]) for r in rows]
            allocated = 0
            if ids:
                placeholders = ",".join(["%s"] * len(ids))
                query = f"UPDATE tickets SET id_user_associado = %s, status = 'vendido' WHERE id IN ({placeholders})"
                cur.execute(query, tuple([user_id] + ids))
                allocated = cur.rowcount or len(ids)
            conn.commit()
            return {"allocated": allocated, "ticket_ids": ids}
        except Exception:
            # Fallback two-step without SKIP LOCKED
            conn.rollback()
            cur.execute(
                (
                    "SELECT id FROM tickets "
                    "WHERE event = %s AND (id_user_associado IS NULL OR id_user_associado = 0) "
                    "AND LOWER(COALESCE(status,'')) IN ('disponível','disponivel','available') "
                    "LIMIT %s"
                ),
                (event_name, count),
            )
            rows = cur.fetchall() or []
            ids = [int(r[0]) for r in rows]
            allocated = 0
            if ids:
                placeholders = ",".join(["%s"] * len(ids))
                query = f"UPDATE tickets SET id_user_associado = %s, status = 'vendido' WHERE id IN ({placeholders})"
                cur.execute(query, tuple([user_id] + ids))
                allocated = cur.rowcount or len(ids)
            conn.commit()
            return {"allocated": allocated, "ticket_ids": ids}
    finally:
        try:
            conn.close()
        except Exception:
            pass


def _response(status: int, payload: Dict[str, Any]) -> Dict[str, Any]:
    return {"statusCode": status, "headers": {"Content-Type": "application/json"}, "body": json.dumps(payload)}


def lambda_handler(event, context):
    try:
        body = _parse_body(event or {})
        user_id, status, event_name = _validate_payload(body)
        if user_id is None or status is None:
            return _response(400, {"message": "Missing required fields", "expected": {"user_id": "number", "status": "Concluida|Cancelada", "event_name": "string"}})

        if not isinstance(event_name, str) or not event_name.strip():
            return _response(400, {"message": "Field 'event_name' is required to finalize checkout"})

        # Busca até 3 locks do evento (sem vínculo usuário)
        locks = _find_event_locks(limit=3, event_name=event_name)

        if status == "cancelada":
            deleted = _delete_locks(locks)
            rds_upd = _update_user_stage_rds(user_id, "sem_ingresso")
            return _response(200, {"message": "Compra cancelada", "locks_deleted": deleted, "user": rds_upd})

        # status == 'concluida'
        allocated_info = _allocate_tickets_rds(event_name, user_id, 3)
        deleted = _delete_locks(locks)
        rds_upd = _update_user_stage_rds(user_id, "comprou")
        return _response(200, {
            "message": "Compra concluída",
            "allocated": allocated_info,
            "locks_deleted": deleted,
            "user": rds_upd,
        })

    except Exception as e:
        return _response(500, {"message": "Internal error", "error": str(e)})
