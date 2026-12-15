from datetime import date, datetime
from decimal import Decimal

from flask import jsonify


def _normalize(value):
    if isinstance(value, list):
        return [_normalize(v) for v in value]
    if isinstance(value, tuple):
        return [_normalize(v) for v in value]
    if isinstance(value, dict):
        return {k: _normalize(v) for k, v in value.items()}
    if isinstance(value, Decimal):
        # Return int when it is a whole number, else float for JSON friendliness.
        if value == value.to_integral_value():
            return int(value)
        return float(value)
    if isinstance(value, (datetime, date)):
        return value.isoformat(sep=" ") if isinstance(value, datetime) else value.isoformat()
    return value


def success_response(message="OK", data=None, status_code=200):
    return jsonify({"success": True, "message": message, "data": _normalize(data)}), status_code


def error_response(message="Error", status_code=400, data=None):
    return jsonify({"success": False, "message": message, "data": _normalize(data)}), status_code
