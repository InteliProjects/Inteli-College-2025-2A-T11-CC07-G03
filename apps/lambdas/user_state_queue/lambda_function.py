
import json
import os
import time
from datetime import datetime, timezone
from typing import Any, Dict, Optional, Tuple

try:
    import boto3  # type: ignore
    from botocore.exceptions import BotoCoreError, ClientError  # type: ignore
except Exception:  # pragma: no cover - boto3 may not be available locally
    boto3 = None
    BotoCoreError = ClientError = Exception

# DB drivers (prefer pure-Python pg8000; psycopg2 as fallback if present)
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


def _validate_payload(payload: Dict[str, Any]) -> Tuple[Optional[int], Optional[str], str, Optional[str]]:
    """
    Enforce strict schema:
      {
        "user_id": "<string>",
        "event_id": "<string>",
        "state": "fila" | "..." (opcional, default "fila")
      }
    Retorna (user_id:int, event_id:str, state:str, error_message)
    """
    if not isinstance(payload, dict):
        return None, None, "fila", "Body must be a JSON object"

    user_id_raw = payload.get("user_id")
    event_id = payload.get("event_id")
    state = payload.get("state") or "fila"

    # user_id precisa ser numérico (INTEGER). Aceita número ou string numérica.
    user_id: Optional[int] = None
    if isinstance(user_id_raw, int):
        user_id = user_id_raw
    elif isinstance(user_id_raw, str) and user_id_raw.strip().isdigit():
        try:
            user_id = int(user_id_raw.strip())
        except Exception:
            user_id = None
    if user_id is None:
        return None, None, state, "Field 'user_id' must be an integer or numeric string"
    if not isinstance(event_id, str) or not event_id.strip():
        return None, None, state, "Field 'event_id' (string) is required"
    if not isinstance(state, str) or not state.strip():
        return None, None, "fila", "Field 'state' must be a non-empty string if provided"

    return user_id, event_id.strip(), state.strip(), None


def _get_db_credentials() -> Tuple[Optional[str], Optional[str], Optional[str]]:
    """Retorna (username, password, error) a partir de variáveis de ambiente."""
    return os.environ.get("RDS_USER"), os.environ.get("RDS_PASSWORD"), None


def _iso_now() -> str:
    # ISO 8601 UTC (lexicographically sortable)
    return datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")

def _db_connect_postgres():  # pragma: no cover
    host = os.environ.get("RDS_HOST")
    port = int(os.environ.get("RDS_PORT", "5432"))
    database = os.environ.get("RDS_DB")
    user, password, cred_err = _get_db_credentials()
    if not (host and user and password and database):
        return None, "Missing RDS env vars or credentials"

    # Prefer pg8000 (pure Python)
    try:
        conn = pg8000.connect(user=user, password=password, host=host, port=port, database=database)
        return conn, None
    except Exception as e:
        last_err = f"pg8000 connect error: {e}"

    # Fallback to psycopg2 if available
    if psycopg2:
        try:
            conn = psycopg2.connect(user=user, password=password, host=host, port=port, dbname=database)
            return conn, None
        except Exception as e:
            return None, f"{last_err}; psycopg2 connect error: {e}"

    return None, f"{last_err}; no psycopg2 available"


def _update_state_rds(user_id: int, new_stage: str, event_id: Optional[str]) -> Dict[str, Any]:
    """
    Atualiza a coluna 'state' na tabela 'users' do RDS, buscando pelo 'username' (user_id recebido).
    Retorna dados atualizados com timestamp ISO gerado no banco (quando possível) ou em memória.
    """
    conn, err = _db_connect_postgres()
    if not conn:
        raise RuntimeError(err or "RDS connection error")

    try:  # pragma: no cover
        cur = conn.cursor()
        # Atualiza por username (único). Não pressupõe colunas de auditoria.
        # Tenta retornar valores atualizados. Se não houver linha, retorna 404 mais adiante.
        try:
            # Primeiro tentamos atualizar a tabela users (gerenciada pelos serviços de auth)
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
            updated_at_iso = _iso_now()
            return {"user_id": row[0], "stage": row[1], "event_id": event_id, "updated_at": updated_at_iso, "table": "users"}
        except Exception:
            # Caso tabela/coluna não exista, caímos para uma tabela auxiliar user_stage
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
    except Exception as e:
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


def _enqueue_in_dynamo(user_id: str, event_id: str, entered_at_iso: str) -> Dict[str, Any]:
    table_name = os.environ.get("QUEUE_TABLE_NAME")
    if not table_name or not boto3:
        raise RuntimeError("DynamoDB not configured")

    try:  # pragma: no cover
        dynamodb = boto3.resource("dynamodb")
        table = dynamodb.Table(table_name)
        item = {"user_id": user_id, "event_id": event_id, "entered_at": entered_at_iso}
        table.put_item(
            Item=item,
            ConditionExpression="attribute_not_exists(user_id) AND attribute_not_exists(event_id)",
        )
        return item
    except ClientError as e:  # Duplicate => already in queue
        if e.response.get("Error", {}).get("Code") == "ConditionalCheckFailedException":
            raise ValueError("already_in_queue")
        raise
    except (BotoCoreError, Exception):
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
        user_id, event_id, new_state, err = _validate_payload(body)
        if err:
            return _response(400, {"message": err, "expected": {"user_id": "string", "event_id": "string", "state": "string (optional)"}})

        # 1) Atualiza estágio no RDS (tabela users.stage, com fallback para user_stage)
        rds_update = _update_state_rds(user_id, new_state, event_id)

        # 2) Enfileira no DynamoDB com schema (user_id, event_id, entered_at ISO8601)
        entered_at_iso = _iso_now()
        queue_item = _enqueue_in_dynamo(str(user_id), event_id, entered_at_iso)

        return _response(
            200,
            {
                "message": "User moved to queue",
                "rds": rds_update,
                "queue": queue_item,
            },
        )
    except Exception as e:
        msg = str(e)
        if msg == "already_in_queue":
            status = 409
        elif msg == "user_not_found":
            status = 404
        else:
            status = 500
        return _response(status, {"message": "Error", "error": msg})
