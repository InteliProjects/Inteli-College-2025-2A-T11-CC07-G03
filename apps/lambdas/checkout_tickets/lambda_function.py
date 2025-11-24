import json
import os
import time
from datetime import datetime, timezone, timedelta
from typing import Any, Dict, Optional, Tuple

try:
    import boto3  # type: ignore
    from botocore.exceptions import BotoCoreError, ClientError  # type: ignore
except Exception:  # pragma: no cover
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
        # For EventBridge Scheduler we pass raw JSON, not wrapped
        return event if isinstance(event, dict) else {}
    if isinstance(body, dict):
        return body
    try:
        return json.loads(body)
    except Exception:
        return {}


def _validate_payload(payload: Dict[str, Any]) -> Tuple[Optional[int], Optional[str]]:
    # Accept 'id_user' (requested) and 'user_id' (consistent with other lambdas)
    raw = payload.get("id_user") if isinstance(payload, dict) else None
    raw = payload.get("user_id") if raw is None and isinstance(payload, dict) else raw
    if isinstance(raw, int):
        return raw, None
    if isinstance(raw, str) and raw.strip().isdigit():
        try:
            return int(raw.strip()), None
        except Exception:
            pass
    return None, "Field 'id_user' (numeric) is required"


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


def _update_state_rds(user_id: int, new_stage: str) -> Dict[str, Any]:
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


def _response(status: int, payload: Dict[str, Any]) -> Dict[str, Any]:
    return {
        "statusCode": status,
        "headers": {"Content-Type": "application/json"},
        "body": json.dumps(payload),
    }


def _schedule_self_in(minutes: int, user_id: int) -> Dict[str, Any]:
    if not boto3:
        raise RuntimeError("boto3 not available for scheduling")

    # Build a one-time schedule using EventBridge Scheduler
    sched = boto3.client("scheduler")
    run_at = datetime.now(timezone.utc) + timedelta(minutes=minutes)
    # at() requires second precision, UTC
    run_at_str = run_at.replace(microsecond=0).strftime("%Y-%m-%dT%H:%M:%SZ")

    # Unique schedule name per user+timestamp
    name = f"checkout-{str(user_id)}-{int(time.time())}"

    # Use AWS SDK target to invoke this same lambda asynchronously
    # RoleArn must allow lambda:InvokeFunction on this function
    role_arn = os.environ.get("SCHEDULER_ROLE_ARN")
    if not role_arn:
        raise RuntimeError("Missing SCHEDULER_ROLE_ARN")

    function_name = os.environ.get("AWS_LAMBDA_FUNCTION_NAME")
    payload = {
        "action": "execute",
        "user_id": str(user_id),
    }

    # Parameters for aws-sdk:lambda:invoke
    sdk_input = {
        "FunctionName": function_name,
        "InvocationType": "Event",
        "Payload": json.dumps(payload),
    }

    resp = sched.create_schedule(
        Name=name,
        ScheduleExpression=f"at({run_at_str})",
        FlexibleTimeWindow={"Mode": "OFF"},
        Target={
            "Arn": "arn:aws:scheduler:::aws-sdk:lambda:invoke",
            "RoleArn": role_arn,
            "Input": json.dumps(sdk_input),
        },
    )
    return {"schedule_name": name, "run_at": run_at_str, "response": resp}


def lambda_handler(event, context):
    try:
        body = _parse_body(event or {})

        # Scheduled execution path
        if isinstance(body, dict) and body.get("action") == "execute":
            user_id, err = _validate_payload(body)
            if err:
                return _response(400, {"message": err})
            result = _update_state_rds(user_id, "sem_ingresso")
            return _response(200, {"message": "User state set to sem_ingresso", "result": result})

        # API path: schedule execution in 20 minutes (customizable via 'delay_minutes')
        user_id, err = _validate_payload(body)
        if err:
            return _response(400, {"message": err, "expected": {"id_user": "<numeric>"}})

        delay_minutes_raw = body.get("delay_minutes") if isinstance(body, dict) else None
        try:
            delay_minutes = int(delay_minutes_raw) if delay_minutes_raw is not None else 20
        except Exception:
            delay_minutes = 20

        sched_info = _schedule_self_in(delay_minutes, user_id)
        return _response(202, {
            "message": "Checkout scheduled",
            "delay_minutes": delay_minutes,
            "schedule": {"name": sched_info.get("schedule_name"), "run_at": sched_info.get("run_at")},
        })

    except Exception as e:
        return _response(500, {"message": "Internal error", "error": str(e)})

