from flask import Blueprint, request
from flask_jwt_extended import get_jwt_identity

from app.services.admin_service import (
    AdminServiceError,
    create_category,
    create_event,
    create_venue,
    delete_category,
    delete_event,
    delete_venue,
    get_dashboard_summary,
    get_event,
    get_reports,
    list_categories,
    list_event_registrations,
    list_events,
    list_venues,
    mark_attendance,
    update_category,
    update_event,
    update_venue,
)
from app.utils.auth import role_required
from app.utils.responses import error_response, success_response


admin_bp = Blueprint("admin", __name__)


def _current_admin_id():
    identity = get_jwt_identity()
    try:
        return int(identity)
    except (TypeError, ValueError):
        return None


# ---------- Dashboard / Reports ----------

@admin_bp.get("/dashboard")
@role_required("admin")
def dashboard():
    data = get_dashboard_summary()
    return success_response("Dashboard fetched successfully", data, 200)


@admin_bp.get("/reports")
@role_required("admin")
def reports():
    data = get_reports()
    return success_response("Reports fetched successfully", data, 200)


# ---------- Events ----------

@admin_bp.get("/events")
@role_required("admin")
def admin_list_events():
    return success_response("Events fetched successfully", list_events(), 200)


@admin_bp.post("/events")
@role_required("admin")
def admin_create_event():
    admin_id = _current_admin_id()
    if admin_id is None:
        return error_response("Invalid authentication token", 401)
    payload = request.get_json(silent=True) or {}
    try:
        event = create_event(admin_id, payload)
        return success_response("Event created successfully", event, 201)
    except AdminServiceError as err:
        return error_response(err.message, err.status_code, err.data)


@admin_bp.get("/events/<int:event_id>")
@role_required("admin")
def admin_get_event(event_id):
    try:
        return success_response("Event fetched successfully", get_event(event_id), 200)
    except AdminServiceError as err:
        return error_response(err.message, err.status_code, err.data)


@admin_bp.patch("/events/<int:event_id>")
@role_required("admin")
def admin_update_event(event_id):
    payload = request.get_json(silent=True) or {}
    try:
        event = update_event(event_id, payload)
        return success_response("Event updated successfully", event, 200)
    except AdminServiceError as err:
        return error_response(err.message, err.status_code, err.data)


@admin_bp.delete("/events/<int:event_id>")
@role_required("admin")
def admin_delete_event(event_id):
    try:
        event = delete_event(event_id)
        return success_response("Event deleted successfully", event, 200)
    except AdminServiceError as err:
        return error_response(err.message, err.status_code, err.data)


# ---------- Categories ----------

@admin_bp.get("/categories")
@role_required("admin")
def admin_list_categories():
    return success_response("Categories fetched successfully", list_categories(), 200)


@admin_bp.post("/categories")
@role_required("admin")
def admin_create_category():
    payload = request.get_json(silent=True) or {}
    try:
        category = create_category(payload)
        return success_response("Category created successfully", category, 201)
    except AdminServiceError as err:
        return error_response(err.message, err.status_code, err.data)


@admin_bp.patch("/categories/<int:category_id>")
@role_required("admin")
def admin_update_category(category_id):
    payload = request.get_json(silent=True) or {}
    try:
        category = update_category(category_id, payload)
        return success_response("Category updated successfully", category, 200)
    except AdminServiceError as err:
        return error_response(err.message, err.status_code, err.data)


@admin_bp.delete("/categories/<int:category_id>")
@role_required("admin")
def admin_delete_category(category_id):
    try:
        category = delete_category(category_id)
        return success_response("Category deleted successfully", category, 200)
    except AdminServiceError as err:
        return error_response(err.message, err.status_code, err.data)


# ---------- Venues ----------

@admin_bp.get("/venues")
@role_required("admin")
def admin_list_venues():
    return success_response("Venues fetched successfully", list_venues(), 200)


@admin_bp.post("/venues")
@role_required("admin")
def admin_create_venue():
    payload = request.get_json(silent=True) or {}
    try:
        venue = create_venue(payload)
        return success_response("Venue created successfully", venue, 201)
    except AdminServiceError as err:
        return error_response(err.message, err.status_code, err.data)


@admin_bp.patch("/venues/<int:venue_id>")
@role_required("admin")
def admin_update_venue(venue_id):
    payload = request.get_json(silent=True) or {}
    try:
        venue = update_venue(venue_id, payload)
        return success_response("Venue updated successfully", venue, 200)
    except AdminServiceError as err:
        return error_response(err.message, err.status_code, err.data)


@admin_bp.delete("/venues/<int:venue_id>")
@role_required("admin")
def admin_delete_venue(venue_id):
    try:
        venue = delete_venue(venue_id)
        return success_response("Venue deleted successfully", venue, 200)
    except AdminServiceError as err:
        return error_response(err.message, err.status_code, err.data)


# ---------- Registrations / Attendance ----------

@admin_bp.get("/events/<int:event_id>/registrations")
@role_required("admin")
def admin_event_registrations(event_id):
    try:
        data = list_event_registrations(event_id)
        return success_response("Event registrations fetched successfully", data, 200)
    except AdminServiceError as err:
        return error_response(err.message, err.status_code, err.data)


@admin_bp.post("/registrations/<int:registration_id>/attendance")
@role_required("admin")
def admin_mark_attendance(registration_id):
    admin_id = _current_admin_id()
    if admin_id is None:
        return error_response("Invalid authentication token", 401)
    payload = request.get_json(silent=True) or {}
    try:
        attendance = mark_attendance(admin_id, registration_id, payload)
        return success_response("Attendance marked successfully", attendance, 200)
    except AdminServiceError as err:
        return error_response(err.message, err.status_code, err.data)
