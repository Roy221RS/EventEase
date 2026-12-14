from flask import Blueprint, request
from flask_jwt_extended import get_jwt_identity

from app.services.student_service import (
    ServiceError,
    cancel_registration,
    create_or_reactivate_registration,
    get_published_event,
    list_published_events,
    list_student_registrations,
    submit_feedback,
)
from app.utils.auth import role_required
from app.utils.responses import error_response, success_response


student_bp = Blueprint("student", __name__)


def _current_student_id():
    identity = get_jwt_identity()
    try:
        return int(identity)
    except (TypeError, ValueError):
        return None


@student_bp.get("/events")
def get_events():
    try:
        events = list_published_events(
            q=request.args.get("q"),
            category_id=request.args.get("category_id"),
            starts_after=request.args.get("starts_after"),
            ends_before=request.args.get("ends_before"),
        )
        return success_response("Events fetched successfully", events, 200)
    except ServiceError as err:
        return error_response(err.message, err.status_code, err.data)


@student_bp.get("/events/<int:event_id>")
def get_event_detail(event_id):
    try:
        event = get_published_event(event_id)
        return success_response("Event fetched successfully", event, 200)
    except ServiceError as err:
        return error_response(err.message, err.status_code, err.data)


@student_bp.get("/student/registrations")
@role_required("student")
def my_registrations():
    student_id = _current_student_id()
    if student_id is None:
        return error_response("Invalid authentication token", 401)
    rows = list_student_registrations(student_id)
    return success_response("Registrations fetched successfully", rows, 200)


@student_bp.post("/student/registrations")
@role_required("student")
def register_for_event():
    student_id = _current_student_id()
    if student_id is None:
        return error_response("Invalid authentication token", 401)

    payload = request.get_json(silent=True) or {}
    if "event_id" not in payload:
        return error_response("event_id is required", 400)

    try:
        registration = create_or_reactivate_registration(student_id, payload.get("event_id"))
        return success_response("Registration successful", registration, 201)
    except ServiceError as err:
        return error_response(err.message, err.status_code, err.data)


@student_bp.patch("/student/registrations/<int:registration_id>/cancel")
@role_required("student")
def cancel_my_registration(registration_id):
    student_id = _current_student_id()
    if student_id is None:
        return error_response("Invalid authentication token", 401)
    try:
        registration = cancel_registration(student_id, registration_id)
        return success_response("Registration cancelled successfully", registration, 200)
    except ServiceError as err:
        return error_response(err.message, err.status_code, err.data)


@student_bp.post("/student/registrations/<int:registration_id>/feedback")
@role_required("student")
def submit_my_feedback(registration_id):
    student_id = _current_student_id()
    if student_id is None:
        return error_response("Invalid authentication token", 401)

    payload = request.get_json(silent=True) or {}
    if "rating" not in payload:
        return error_response("rating is required", 400)

    try:
        feedback = submit_feedback(
            student_id=student_id,
            registration_id=registration_id,
            rating=payload.get("rating"),
            comments=payload.get("comments"),
        )
        return success_response("Feedback submitted successfully", feedback, 201)
    except ServiceError as err:
        return error_response(err.message, err.status_code, err.data)
