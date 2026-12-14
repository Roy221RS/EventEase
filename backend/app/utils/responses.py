from flask import jsonify


def success_response(message="OK", data=None, status_code=200):
    return jsonify({"success": True, "message": message, "data": data}), status_code


def error_response(message="Error", status_code=400, data=None):
    return jsonify({"success": False, "message": message, "data": data}), status_code
