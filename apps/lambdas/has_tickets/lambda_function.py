import json
import os
import uuid
from typing import Any, Dict, Optional, Tuple

try:
    import boto3  # type: ignore
    from botocore.exceptions import BotoCoreError, ClientError  # type: ignore
except Exception:  # pragma: no cover - boto3 may not be available locally
    boto3 = None
    BotoCoreError = ClientError = Exception

# Prefer pure-Python driver; fallback to psycopg2 if present
import pg8000  # type: ignore
try:  # pragma: no cover
    import psycopg2  # type: ignore
except Exception:  # pragma: no cover
    psycopg2 = None


def _parse_body(event: Dict[str, Any]) -> Dict[str, Any]:
    body = event.get("body") if isinstance(event, dict) else None
    if body is None:
        return {}
    if isinstance(body, dict):
        return body
    try:
        return json.loads(body)
    except Exception:
        return {}


def _validate_payload(payload: Dict[str, Any]) -> Tuple[Optional[int], Optional[str], Optional[str]]:
    """
    Espera um JSON com:
      - nome_evento (ou event_name): string
      - user_id: inteiro ou string numérica
    Retorna (user_id:int|None, event_name:str|None, error:str|None)
    """
    if not isinstance(payload, dict):
        return None, None, "Body must be a JSON object"

    event_name = (
        payload.get("nome_evento")
        or payload.get("event_name")
        or payload.get("eventName")
    )
    if not isinstance(event_name, str) or not event_name.strip():
        return None, None, "Field 'nome_evento' (string) is required"

    user_id_raw = payload.get("user_id")
    user_id: Optional[int] = None
    if isinstance(user_id_raw, int):
        user_id = user_id_raw
    elif isinstance(user_id_raw, str) and user_id_raw.strip().isdigit():
        try:
            user_id = int(user_id_raw.strip())
        except Exception:
            user_id = None
    if user_id is None:
        return None, None, "Field 'user_id' must be an integer or numeric string"

    return user_id, event_name.strip(), None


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


def _count_available_tickets_rds(event_name: str) -> int:
    """
    Conta ingressos disponíveis no RDS (tabela 'tickets').
    Critérios resilientes ao schema:
      - event = :event_name
      - (status IN ('disponível','available') OR id_user_associado IS NULL OR id_user_associado = 0)
    """
    conn, err = _db_connect_postgres()
    if not conn:
        raise RuntimeError(err or "RDS connection error")

    sql = (
        "SELECT COUNT(*) FROM tickets "
        "WHERE event = %s AND ("
        "  LOWER(COALESCE(status, '')) IN ('disponível','disponivel','available')"
        "  OR id_user_associado IS NULL"
        "  OR id_user_associado = 0"
        ")"
    )
    try:  # pragma: no cover
        cur = conn.cursor()
        # pg8000 uses %s param style as well
        cur.execute(sql, (event_name,))
        row = cur.fetchone()
        return int(row[0]) if row else 0
    finally:
        try:
            conn.close()
        except Exception:
            pass


def _count_pending_locks_dynamo(event_name: str) -> int:
    table_name = os.environ.get("TICKETS_LOCKING_TABLE_NAME") or os.environ.get("TICKET_LOCKS_TABLE_NAME")
    if not table_name or not boto3:
        raise RuntimeError("DynamoDB not configured for ticket locks")

    dynamodb = boto3.resource("dynamodb")
    table = dynamodb.Table(table_name)

    # Use GSI status_index: hash = event_name, range = ticket_status
    try:  # pragma: no cover
        resp = table.query(
            IndexName="status_index",
            KeyConditionExpression=boto3.dynamodb.conditions.Key("event_name").eq(event_name)
            & boto3.dynamodb.conditions.Key("ticket_status").eq("pending"),
            Select="COUNT",
        )
        return int(resp.get("Count", 0))
    except ClientError as e:
        # Fallback: full scan filtering (less efficient, but resilient)
        if e.response.get("Error", {}).get("Code") not in ("ValidationException", "ResourceNotFoundException"):
            raise
    except Exception:
        pass

    # Fallback scan if index is missing
    resp = table.scan(
        FilterExpression=(
            boto3.dynamodb.conditions.Attr("event_name").eq(event_name)
            & boto3.dynamodb.conditions.Attr("ticket_status").eq("pending")
        ),
        Select="COUNT",
    )
    return int(resp.get("Count", 0))


def _create_locks_for_user(event_name: str, user_id: int) -> int:
    table_name = os.environ.get("TICKETS_LOCKING_TABLE_NAME") or os.environ.get("TICKET_LOCKS_TABLE_NAME")
    if not table_name or not boto3:
        raise RuntimeError("DynamoDB not configured for ticket locks")

    dynamodb = boto3.resource("dynamodb")
    table = dynamodb.Table(table_name)
    created = 0
    for _ in range(3):  # create exactly 3 locks (sem vínculo a usuário)
        item = {
            "ticket_id": str(uuid.uuid4()),
            "event_name": event_name,
            "ticket_status": "pending",
        }
        table.put_item(Item=item)
        created += 1
    return created


def _update_state_rds(user_id: int, new_stage: str, event_id: Optional[str]) -> Dict[str, Any]:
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
            return {"user_id": row[0], "stage": row[1], "event_id": event_id, "table": "users"}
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
            import time
            now_ts = int(time.time())
            cur.execute(
                """
                INSERT INTO user_stage (user_id, stage, updated_at, event_id)
                VALUES (%s, %s, %s, %s)
                ON CONFLICT (user_id)
                DO UPDATE SET stage = EXCLUDED.stage, updated_at = EXCLUDED.updated_at, event_id = EXCLUDED.event_id
                RETURNING user_id, stage, updated_at, event_id
                """,
                (user_id, new_stage, now_ts, event_id),
            )
            row = cur.fetchone()
            conn.commit()
            return {"user_id": row[0], "stage": row[1], "event_id": row[3], "updated_at": row[2], "table": "user_stage"}
    except Exception:
        try:
            conn.rollback()
        except Exception:
            pass
        raise
    finally:
        try:
            conn.close()
        except Exception:
            pass


def _remove_from_queue(user_id: int, event_name: str) -> Dict[str, Any]:
    table_name = os.environ.get("QUEUE_TABLE_NAME")
    if not table_name or not boto3:
        raise RuntimeError("DynamoDB not configured for queue")

    dynamodb = boto3.resource("dynamodb")
    table = dynamodb.Table(table_name)

    key = {"user_id": str(user_id), "event_id": event_name}
    try:  # pragma: no cover
        resp = table.delete_item(
            Key=key,
            ReturnValues="ALL_OLD",
        )
        deleted = resp.get("Attributes") is not None
        return {"deleted": deleted, "key": key}
    except (ClientError, BotoCoreError) as e:
        raise


def _response(status: int, payload: Dict[str, Any]) -> Dict[str, Any]:
    return {
        "statusCode": status,
        "headers": {"Content-Type": "application/json"},
        "body": json.dumps(payload),
    }


def lambda_handler(event, context):
    try:
        body = _parse_body(event or {})
        user_id, event_name, err = _validate_payload(body)
        if err:
            return _response(400, {"message": err, "expected": {"nome_evento": "string", "user_id": "integer"}})

        # 1) RDS: ingressos disponíveis para o evento
        tickets_rds = _count_available_tickets_rds(event_name)

        # 2) DynamoDB: locks pendentes para o evento
        tickets_pending = _count_pending_locks_dynamo(event_name)

        # 3) Disponibilidade efetiva
        ingressos_disponiveis = max(0, tickets_rds - tickets_pending)

        # 4) Se disponível > 3 => ações para liberar compra
        if ingressos_disponiveis > 3:
            created = _create_locks_for_user(event_name, user_id)
            rds_update = _update_state_rds(user_id, "pagina_compra", event_name)
            queue_del = _remove_from_queue(user_id, event_name)

            return _response(
                200,
                {
                    "message": "Usuário liberado para compra",
                    "disponiveis": ingressos_disponiveis,
                    "rds_count": tickets_rds,
                    "pending_locks": tickets_pending,
                    "locks_created": created,
                    "user_state": rds_update,
                    "queue": queue_del,
                },
            )

        # Caso contrário, apenas informa a disponibilidade
        return _response(
            200,
            {
                "message": "Usuário permanece na fila",
                "disponiveis": ingressos_disponiveis,
                "rds_count": tickets_rds,
                "pending_locks": tickets_pending,
            },
        )

    except Exception as e:
        return _response(500, {"message": "Internal error", "error": str(e)})
