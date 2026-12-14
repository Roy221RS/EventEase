from datetime import datetime

from mysql.connector import Error

from app.db import map_db_error, query_all, query_one, transaction


class ServiceError(Exception):
    def __init__(self, message, status_code=400, data=None):
        super().__init__(message)
        self.message = message
        self.status_code = status_code
        self.data = data


def _parse_positive_int(value, field_name):
    try:
        parsed = int(value)
    except (TypeError, ValueError):
        raise ServiceError(f"{field_name} must be an integer", 400)
    if parsed <= 0:
        raise ServiceError(f"{field_name} must be a positive integer", 400)
    return parsed


def _event_select_base(where_clause, params):
    sql = f"""
        SELECT
            e.event_id,
            e.title,
            e.description,
            e.category_id,
            c.category_name,
            e.venue_id,
            v.venue_name,
            v.location AS venue_location,
            e.starts_at,
            e.ends_at,
            e.max_capacity,
            e.registered_count,
            (e.max_capacity - e.registered_count) AS available_seats,
            e.status,
            e.created_by,
            e.created_at,
            e.updated_at
        FROM events e
        LEFT JOIN categories c ON c.category_id = e.category_id
        LEFT JOIN venues v ON v.venue_id = e.venue_id
        {where_clause}
        ORDER BY e.starts_at ASC, e.event_id ASC
    """
    return query_all(sql, params)


def list_published_events(q=None, category_id=None, starts_after=None, ends_before=None):
    conditions = ["e.status = 'published'"]
    params = []

    if q:
        q = q.strip()
        if q:
            like = f"%{q}%"
            conditions.append("(e.title LIKE %s OR e.description LIKE %s)")
            params.extend([like, like])

    if category_id is not None and category_id != "":
        cid = _parse_positive_int(category_id, "category_id")
        conditions.append("e.category_id = %s")
        params.append(cid)

    # Optional date filters (ISO/date-time strings accepted by MySQL DATETIME parsing)
    if starts_after:
        try:
            # validate basic format; let MySQL parse too
            datetime.fromisoformat(starts_after.replace("Z", "+00:00"))
        except ValueError:
            raise ServiceError("starts_after must be a valid ISO datetime", 400)
        conditions.append("e.starts_at >= %s")
        params.append(starts_after)

    if ends_before:
        try:
            datetime.fromisoformat(ends_before.replace("Z", "+00:00"))
        except ValueError:
            raise ServiceError("ends_before must be a valid ISO datetime", 400)
        conditions.append("e.ends_at <= %s")
        params.append(ends_before)

    where_clause = "WHERE " + " AND ".join(conditions)
    return _event_select_base(where_clause, tuple(params))


def get_published_event(event_id):
    event_id = _parse_positive_int(event_id, "event_id")
    rows = _event_select_base("WHERE e.event_id = %s AND e.status = 'published'", (event_id,))
    if not rows:
        raise ServiceError("Event not found", 404)
    return rows[0]


def list_student_registrations(student_id):
    return query_all(
        """
        SELECT
            r.registration_id,
            r.student_id,
            r.event_id,
            r.registered_at,
            r.status AS registration_status,
            e.title AS event_title,
            e.description AS event_description,
            e.starts_at,
            e.ends_at,
            e.status AS event_status,
            e.max_capacity,
            e.registered_count,
            (e.max_capacity - e.registered_count) AS available_seats,
            c.category_id,
            c.category_name,
            v.venue_id,
            v.venue_name,
            v.location AS venue_location,
            a.attendance_id,
            a.attendance_status,
            a.marked_at AS attendance_marked_at,
            f.feedback_id,
            f.rating AS feedback_rating,
            f.comments AS feedback_comments,
            f.submitted_at AS feedback_submitted_at
        FROM registrations r
        JOIN events e ON e.event_id = r.event_id
        LEFT JOIN categories c ON c.category_id = e.category_id
        LEFT JOIN venues v ON v.venue_id = e.venue_id
        LEFT JOIN attendance a ON a.registration_id = r.registration_id
        LEFT JOIN feedback f ON f.registration_id = r.registration_id
        WHERE r.student_id = %s
        ORDER BY r.registered_at DESC, r.registration_id DESC
        """,
        (student_id,),
    )


def create_or_reactivate_registration(student_id, event_id):
    event_id = _parse_positive_int(event_id, "event_id")

    try:
        with transaction() as cursor:
            # Lock event row so status/capacity check is consistent with trigger behavior.
            cursor.execute(
                """
                SELECT event_id, status, max_capacity, registered_count
                FROM events
                WHERE event_id = %s
                FOR UPDATE
                """,
                (event_id,),
            )
            event = cursor.fetchone()
            if not event:
                raise ServiceError("Event not found", 404)
            if event["status"] != "published":
                raise ServiceError("Event is not open for registration", 409)

            cursor.execute(
                """
                SELECT registration_id, status
                FROM registrations
                WHERE student_id = %s AND event_id = %s
                FOR UPDATE
                """,
                (student_id, event_id),
            )
            existing = cursor.fetchone()

            if existing:
                if existing["status"] == "confirmed":
                    raise ServiceError("You are already registered for this event", 409)
                # Reactivate cancelled registration. Trigger handles seat reservation.
                cursor.execute(
                    """
                    UPDATE registrations
                    SET status = 'confirmed', registered_at = CURRENT_TIMESTAMP
                    WHERE registration_id = %s AND status = 'cancelled'
                    """,
                    (existing["registration_id"],),
                )
                if cursor.rowcount == 0:
                    raise ServiceError("Registration could not be reactivated", 409)
                registration_id = existing["registration_id"]
            else:
                cursor.execute(
                    """
                    INSERT INTO registrations (student_id, event_id, status)
                    VALUES (%s, %s, 'confirmed')
                    """,
                    (student_id, event_id),
                )
                registration_id = cursor.lastrowid

            cursor.execute(
                """
                SELECT
                    r.registration_id,
                    r.student_id,
                    r.event_id,
                    r.registered_at,
                    r.status AS registration_status,
                    e.title AS event_title,
                    e.status AS event_status,
                    e.max_capacity,
                    e.registered_count,
                    (e.max_capacity - e.registered_count) AS available_seats
                FROM registrations r
                JOIN events e ON e.event_id = r.event_id
                WHERE r.registration_id = %s
                """,
                (registration_id,),
            )
            return cursor.fetchone()
    except ServiceError:
        raise
    except Error as err:
        status_code, message = map_db_error(err)
        # Preserve trigger message for full/capacity conflicts when available.
        if status_code == 409 and getattr(err, "sqlstate", None) == "45000":
            message = getattr(err, "msg", None) or message
        raise ServiceError(message, status_code)


def cancel_registration(student_id, registration_id):
    registration_id = _parse_positive_int(registration_id, "registration_id")
    try:
        with transaction() as cursor:
            cursor.execute(
                """
                SELECT registration_id, student_id, event_id, status
                FROM registrations
                WHERE registration_id = %s
                FOR UPDATE
                """,
                (registration_id,),
            )
            reg = cursor.fetchone()
            if not reg:
                raise ServiceError("Registration not found", 404)
            if reg["student_id"] != student_id:
                raise ServiceError("Forbidden: you do not own this registration", 403)
            if reg["status"] == "cancelled":
                raise ServiceError("Registration is already cancelled", 409)

            cursor.execute(
                """
                UPDATE registrations
                SET status = 'cancelled'
                WHERE registration_id = %s AND student_id = %s AND status = 'confirmed'
                """,
                (registration_id, student_id),
            )
            if cursor.rowcount == 0:
                raise ServiceError("Registration could not be cancelled", 409)

            cursor.execute(
                """
                SELECT
                    r.registration_id,
                    r.student_id,
                    r.event_id,
                    r.registered_at,
                    r.status AS registration_status,
                    e.title AS event_title,
                    e.max_capacity,
                    e.registered_count,
                    (e.max_capacity - e.registered_count) AS available_seats
                FROM registrations r
                JOIN events e ON e.event_id = r.event_id
                WHERE r.registration_id = %s
                """,
                (registration_id,),
            )
            return cursor.fetchone()
    except ServiceError:
        raise
    except Error as err:
        status_code, message = map_db_error(err)
        if status_code == 409 and getattr(err, "sqlstate", None) == "45000":
            message = getattr(err, "msg", None) or message
        raise ServiceError(message, status_code)


def submit_feedback(student_id, registration_id, rating, comments):
    registration_id = _parse_positive_int(registration_id, "registration_id")
    try:
        rating_int = int(rating)
    except (TypeError, ValueError):
        raise ServiceError("rating must be an integer between 1 and 5", 400)
    if rating_int < 1 or rating_int > 5:
        raise ServiceError("rating must be between 1 and 5", 400)

    if comments is not None and not isinstance(comments, str):
        raise ServiceError("comments must be a string", 400)
    comments = (comments or "").strip()
    if len(comments) > 5000:
        raise ServiceError("comments are too long", 400)

    try:
        with transaction() as cursor:
            cursor.execute(
                """
                SELECT registration_id, student_id, status
                FROM registrations
                WHERE registration_id = %s
                FOR UPDATE
                """,
                (registration_id,),
            )
            reg = cursor.fetchone()
            if not reg:
                raise ServiceError("Registration not found", 404)
            if reg["student_id"] != student_id:
                raise ServiceError("Forbidden: you do not own this registration", 403)
            if reg["status"] != "confirmed":
                raise ServiceError("Feedback can only be submitted for confirmed registrations", 409)

            # Pre-check for clearer message (DB trigger/unique also enforce).
            cursor.execute(
                "SELECT attendance_id, attendance_status FROM attendance WHERE registration_id = %s",
                (registration_id,),
            )
            attendance = cursor.fetchone()
            if not attendance or attendance.get("attendance_status") != "present":
                raise ServiceError("Feedback is allowed only after attendance is marked as present", 409)

            cursor.execute(
                "SELECT feedback_id FROM feedback WHERE registration_id = %s",
                (registration_id,),
            )
            if cursor.fetchone():
                raise ServiceError("Feedback has already been submitted for this registration", 409)

            cursor.execute(
                """
                INSERT INTO feedback (registration_id, rating, comments)
                VALUES (%s, %s, %s)
                """,
                (registration_id, rating_int, comments or None),
            )
            feedback_id = cursor.lastrowid
            cursor.execute(
                """
                SELECT feedback_id, registration_id, rating, comments, submitted_at
                FROM feedback
                WHERE feedback_id = %s
                """,
                (feedback_id,),
            )
            return cursor.fetchone()
    except ServiceError:
        raise
    except Error as err:
        status_code, message = map_db_error(err)
        if status_code == 409 and getattr(err, "sqlstate", None) == "45000":
            message = getattr(err, "msg", None) or message
        raise ServiceError(message, status_code)
