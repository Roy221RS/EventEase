from functools import wraps

from flask import request

from flask_jwt_extended import get_jwt, verify_jwt_in_request

from app.utils.responses import error_response


def role_required(*roles):
    """Require a valid JWT and one of the allowed roles.

    JWT identity is the user's id (string/int). Role is stored as an additional claim.
    """
    allowed = {str(r).lower() for r in roles}

    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            # Allow CORS preflight requests through without auth.
            if request.method == "OPTIONS":
                return fn(*args, **kwargs)
            verify_jwt_in_request()
            claims = get_jwt()
            role = str(claims.get("role", "")).lower()
            if role not in allowed:
                return error_response("Forbidden: insufficient permissions", 403)
            return fn(*args, **kwargs)

        return wrapper

    return decorator


def current_user():
    """Return (user_id, role) from JWT. Assumes JWT already verified."""
    claims = get_jwt()
    identity = claims.get("sub")
    # flask-jwt-extended stores subject as 'sub'; we also accept identity via get_jwt_identity at call sites
    role = str(claims.get("role", "")).lower()
    try:
        user_id = int(identity)
    except (TypeError, ValueError):
        user_id = identity
    return user_id, role
