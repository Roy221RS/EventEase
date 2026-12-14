from contextlib import contextmanager

import mysql.connector
from mysql.connector import Error

from app.config import Config


class DatabaseError(Exception):
    """Base exception for database operations."""


class DatabaseConflictError(DatabaseError):
    def __init__(self, message="Database conflict", original=None):
        super().__init__(message)
        self.message = message
        self.original = original


class DatabaseNotFoundError(DatabaseError):
    def __init__(self, message="Resource not found", original=None):
        super().__init__(message)
        self.message = message
        self.original = original


def get_connection():
    return mysql.connector.connect(
        host=Config.DB_HOST,
        port=Config.DB_PORT,
        user=Config.DB_USER,
        password=Config.DB_PASSWORD,
        database=Config.DB_NAME,
        autocommit=False,
    )


@contextmanager
def get_db_cursor(dictionary=True, commit=False):
    conn = None
    cursor = None
    try:
        conn = get_connection()
        cursor = conn.cursor(dictionary=dictionary)
        yield cursor
        if commit:
            conn.commit()
    except Error:
        if conn:
            conn.rollback()
        raise
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()


def query_all(sql, params=None):
    with get_db_cursor(dictionary=True) as cursor:
        cursor.execute(sql, params or ())
        return cursor.fetchall()


def query_one(sql, params=None):
    with get_db_cursor(dictionary=True) as cursor:
        cursor.execute(sql, params or ())
        return cursor.fetchone()


def execute(sql, params=None):
    with get_db_cursor(dictionary=True, commit=True) as cursor:
        cursor.execute(sql, params or ())
        return {"rowcount": cursor.rowcount, "lastrowid": cursor.lastrowid}


@contextmanager
def transaction():
    """Yield a cursor inside a transaction; commits on success, rolls back on error."""
    conn = None
    cursor = None
    try:
        conn = get_connection()
        cursor = conn.cursor(dictionary=True)
        yield cursor
        conn.commit()
    except Error:
        if conn:
            conn.rollback()
        raise
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()


def map_db_error(err):
    """Map mysql-connector errors to (status_code, message)."""
    # mysql.connector.Error exposes errno/sqlstate/msg in most cases
    errno = getattr(err, "errno", None)
    sqlstate = getattr(err, "sqlstate", None)
    msg = getattr(err, "msg", str(err)) or "Database error"

    # Trigger/application SIGNAL
    if sqlstate == "45000":
        return 409, msg

    # Duplicate entry
    if errno == 1062:
        return 409, "Duplicate or conflicting record"

    # Foreign key constraint fails (cannot add/update child)
    if errno == 1452:
        return 400, "Invalid reference to related record"

    # Foreign key constraint fails (cannot delete/update parent)
    if errno == 1451:
        return 409, "Record cannot be modified or deleted because related records exist"

    # Check constraint / bad data (MySQL 8.0.16+ uses 3819; some cases 4025)
    if errno in (3819, 4025):
        return 400, msg

    # Data too long / invalid value / truncation-like
    if errno in (1406, 1264, 1366, 1292):
        return 400, "Invalid data provided"

    return 500, "Database error"
