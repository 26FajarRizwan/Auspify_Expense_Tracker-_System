import os
import psycopg2
import psycopg2.extras
from dotenv import load_dotenv

load_dotenv()

NEON_DATABASE_URL = os.getenv("NEON_DATABASE_URL")

if not NEON_DATABASE_URL:
    raise RuntimeError("NEON_DATABASE_URL is not set. Copy .env.example to .env and fill it in.")


def get_conn():
    """
    FastAPI dependency: opens a fresh connection per request and closes it
    when the request finishes.

    We deliberately do NOT keep a long-lived connection pool here — Neon's
    serverless Postgres aggressively closes idle connections, and reusing a
    stale pooled connection causes 'SSL connection has been closed
    unexpectedly' errors. Opening a new connection per request is slightly
    slower but reliable, especially if you're using Neon's pooled
    connection string (which already does pooling on Neon's side).
    """
    conn = psycopg2.connect(NEON_DATABASE_URL, cursor_factory=psycopg2.extras.RealDictCursor)
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()
