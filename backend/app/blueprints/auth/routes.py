from flask import Blueprint, request
from flask_jwt_extended import create_access_token, get_jwt, get_jwt_identity, verify_jwt_in_request
from werkzeug.security import check_password_hash

from app.db import query_one
from app.utils.responses import error_response, success_response


auth_bp = Blueprint("auth", __name__)


def _find_user_by_email(email):
    """Look up a user in students then admins. Returns (role, row) or (None, None)."""
    student = query_one(
        """
        SELECT student_id AS id, full_name, email, password_hash, department, academic_year
        FROM students
        WHERE email = %s
        LIMIT 1
        """,
        (email,),
    )
    if student:
        return "student", student

    admin = query_one(
        """
        SELECT admin_id AS id, full_name, email, password_hash
        FROM admins
        WHERE email = %s
        LIMIT 1
        """,
        (email,),
    )
    if admin:
        return "admin", admin

    return None, None


def _public_user(role, row):
    base = {
        "id": row["id"],
        "full_name": row.get("full_name"),
        "email": row.get("email"),
        "role": role,
    }
    if role == "student":
        base["department"] = row.get("department")
        base["academic_year"] = row.get("academic_year")
    return base


@auth_bp.post("/login")
def login():
    payload = request.get_json(silent=True) or {}
    email = (payload.get("email") or "").strip().lower()
    password = payload.get("password") or ""

    if not email or not password:
        return error_response("Email and password are required", 400)

    role, user = _find_user_by_email(email)
    if not user or not check_password_hash(user.get("password_hash") or "", password):
        return error_response("Invalid email or password", 401)

    claims = {"role": role}
    access_token = create_access_token(identity=str(user["id"]), additional_claims=claims)

    return success_response(
        "Login successful",
        {
            "access_token": access_token,
            "role": role,
            "user": _public_user(role, user),
        },
        200,
    )


@auth_bp.get("/me")
def me():
    verify_jwt_in_request()
    claims = get_jwt()
    role = str(claims.get("role", "")).lower()
    identity = get_jwt_identity()
    try:
        user_id = int(identity)
    except (TypeError, ValueError):
        return error_response("Invalid authentication token", 401)

    if role == "student":
        row = query_one(
            """
            SELECT student_id AS id, full_name, email, department, academic_year
            FROM students
            WHERE student_id = %s
            LIMIT 1
            """,
            (user_id,),
        )
    elif role == "admin":
        row = query_one(
            """
            SELECT admin_id AS id, full_name, email
            FROM admins
            WHERE admin_id = %s
            LIMIT 1
            """,
            (user_id,),
        )
    else:
        return error_response("Invalid authentication token", 401)

    if not row:
        return error_response("User not found", 404)

    return success_response("Authenticated user", _public_user(role, row), 200)
