from datetime import datetime

from mysql.connector import Error

from app.db import map_db_error, query_all, query_one, transaction


class AdminServiceError(Exception):
    def __init__(self, message, status_code=400, data=None):
        super().__init__(message)
        self.message = message
        self.status_code = status_code
        self.data = data


ALLOWED_EVENT_STATUSES = {"draft", "published", "cancelled", "completed"}
ALLOWED_ATTENDANCE_STATUSES = {"present", "absent"}


def _parse_positive_int(value, field_name):
    try:
        parsed = int(value)
    except (TypeError, ValueError):
        raise AdminServiceError(f"{field_name} must be an integer", 400)
    if parsed <= 0:
        raise AdminServiceError(f"{field_name} must be a positive integer", 400)
    return parsed


def _require_str(payload, field, max_len=None):
    value = payload.get(field)
    if not isinstance(value, str) or not value.strip():
        raise AdminServiceError(f"{field} is required", 400)
    value = value.strip()
    if max_len and len(value) > max_len:
        raise AdminServiceError(f"{field} is too long", 400)
    return value


def _optional_str(payload, field, max_len=None):
    if field not in payload:
        return None
    value = payload.get(field)
    if value is None:
        return None
    if not isinstance(value, str):
        raise AdminServiceError(f"{field} must be a string", 400)
    value = value.strip()
    if max_len and len(value) > max_len:
        raise AdminServiceError(f"{field} is too long", 400)
    return value


def _parse_datetime(value, field_name, required=True):
    if value is None or (isinstance(value, str) and not value.strip()):
        if required:
            raise AdminServiceError(f"{field_name} is required", 400)
        return None
    if not isinstance(value, str):
        raise AdminServiceError(f"{field_name} must be an ISO datetime string", 400)
    raw = value.strip()
    try:
        dt = datetime.fromisoformat(raw.replace("Z", "+00:00"))
    except ValueError:
        raise AdminServiceError(f"{field_name} must be a valid ISO datetime", 400)
    if dt.tzinfo is not None:
        # Convert to naive local-ish value by dropping tz info; acceptable for CCA scope.
        dt = dt.replace(tzinfo=None)
    return dt


def _dt_to_db(dt):
    return dt.strftime("%Y-%m-%d %H:%M:%S") if dt else None


def _validate_status(value, allowed, field_name):
    if not isinstance(value, str):
        raise AdminServiceError(f"{field_name} must be a string", 400)
    value = value.strip().lower()
    if value not in allowed:
        raise AdminServiceError(f"{field_name} must be one of: {', '.join(sorted(allowed))}", 400)
    return value


def _get_event_or_404(event_id):
    row = query_one(
        """
        SELECT
            e.event_id, e.title, e.description, e.category_id, c.category_name,
            e.venue_id, v.venue_name, v.location AS venue_location, v.capacity AS venue_capacity,
            e.starts_at, e.ends_at, e.max_capacity, e.registered_count,
            (e.max_capacity - e.registered_count) AS available_seats,
            e.status, e.created_by, e.created_at, e.updated_at
        FROM events e
        LEFT JOIN categories c ON c.category_id = e.category_id
        LEFT JOIN venues v ON v.venue_id = e.venue_id
        WHERE e.event_id = %s
        """,
        (event_id,),
    )
    if not row:
        raise AdminServiceError("Event not found", 404)
    return row


# ---------- Dashboard / Reports ----------

def get_dashboard_summary():
    totals = query_one(
        """
        SELECT
            (SELECT COUNT(*) FROM students) AS total_students,
            (SELECT COUNT(*) FROM events) AS total_events,
            (SELECT COUNT(*) FROM events WHERE status = 'published') AS published_events,
            (SELECT COUNT(*) FROM registrations WHERE status = 'confirmed') AS confirmed_registrations,
            (SELECT COUNT(*) FROM registrations WHERE status = 'cancelled') AS cancelled_registrations,
            (SELECT COUNT(*) FROM attendance WHERE attendance_status = 'present') AS present_count,
            (SELECT COUNT(*) FROM feedback) AS feedback_count
        """
    )

    upcoming = query_all(
        """
        SELECT
            e.event_id, e.title, e.starts_at, e.ends_at, e.max_capacity, e.registered_count,
            (e.max_capacity - e.registered_count) AS available_seats,
            c.category_name, v.venue_name
        FROM events e
        LEFT JOIN categories c ON c.category_id = e.category_id
        LEFT JOIN venues v ON v.venue_id = e.venue_id
        WHERE e.status = 'published' AND e.starts_at >= NOW()
        ORDER BY e.starts_at ASC
        LIMIT 5
        """
    )

    return {"totals": totals or {}, "upcoming_events": upcoming}


def get_reports():
    popular_events = query_all(
        """
        SELECT
            e.event_id,
            e.title,
            e.status,
            c.category_name,
            COUNT(r.registration_id) AS confirmed_registrations
        FROM events e
        LEFT JOIN categories c ON c.category_id = e.category_id
        LEFT JOIN registrations r
            ON r.event_id = e.event_id AND r.status = 'confirmed'
        GROUP BY e.event_id, e.title, e.status, c.category_name
        ORDER BY confirmed_registrations DESC, e.starts_at DESC
        LIMIT 10
        """
    )

    registrations_by_department = query_all(
        """
        SELECT
            s.department,
            COUNT(r.registration_id) AS total_registrations,
            SUM(CASE WHEN r.status = 'confirmed' THEN 1 ELSE 0 END) AS confirmed_registrations,
            SUM(CASE WHEN r.status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled_registrations
        FROM students s
        LEFT JOIN registrations r ON r.student_id = s.student_id
        GROUP BY s.department
        ORDER BY confirmed_registrations DESC, total_registrations DESC
        """
    )

    attendance_percentage = query_all(
        """
        SELECT
            e.event_id,
            e.title,
            e.status,
            COUNT(r.registration_id) AS confirmed_registrations,
            SUM(CASE WHEN a.attendance_status = 'present' THEN 1 ELSE 0 END) AS present_count,
            ROUND(
                (SUM(CASE WHEN a.attendance_status = 'present' THEN 1 ELSE 0 END) * 100.0) /
                NULLIF(COUNT(r.registration_id), 0),
                2
            ) AS attendance_percentage
        FROM events e
        LEFT JOIN registrations r
            ON r.event_id = e.event_id AND r.status = 'confirmed'
        LEFT JOIN attendance a
            ON a.registration_id = r.registration_id
        WHERE e.status = 'completed'
        GROUP BY e.event_id, e.title, e.status
        ORDER BY attendance_percentage DESC, confirmed_registrations DESC
        """
    )

    average_feedback = query_all(
        """
        SELECT
            e.event_id,
            e.title,
            COUNT(f.feedback_id) AS feedback_count,
            ROUND(AVG(f.rating), 2) AS average_rating
        FROM events e
        LEFT JOIN registrations r ON r.event_id = e.event_id
        LEFT JOIN feedback f ON f.registration_id = r.registration_id
        GROUP BY e.event_id, e.title
        HAVING COUNT(f.feedback_id) > 0
        ORDER BY average_rating DESC, feedback_count DESC
        """
    )

    upcoming_with_seats = query_all(
        """
        SELECT
            e.event_id,
            e.title,
            e.starts_at,
            e.ends_at,
            e.max_capacity,
            e.registered_count,
            (e.max_capacity - e.registered_count) AS remaining_seats,
            c.category_name,
            v.venue_name,
            v.location AS venue_location
        FROM events e
        LEFT JOIN categories c ON c.category_id = e.category_id
        LEFT JOIN venues v ON v.venue_id = e.venue_id
        WHERE e.status = 'published' AND e.starts_at >= NOW()
        ORDER BY e.starts_at ASC
        """
    )

    events_no_registrations = query_all(
        """
        SELECT
            e.event_id,
            e.title,
            e.status,
            e.starts_at,
            c.category_name
        FROM events e
        LEFT JOIN categories c ON c.category_id = e.category_id
        LEFT JOIN registrations r
            ON r.event_id = e.event_id AND r.status = 'confirmed'
        GROUP BY e.event_id, e.title, e.status, e.starts_at, c.category_name
        HAVING COUNT(r.registration_id) = 0
        ORDER BY e.starts_at DESC
        """
    )

    return {
        "popular_events": popular_events,
        "registrations_by_department": registrations_by_department,
        "attendance_percentage": attendance_percentage,
        "average_feedback": average_feedback,
        "upcoming_events_with_remaining_seats": upcoming_with_seats,
        "events_with_no_registrations": events_no_registrations,
    }


# ---------- Events ----------

def list_events():
    return query_all(
        """
        SELECT
            e.event_id, e.title, e.description, e.category_id, c.category_name,
            e.venue_id, v.venue_name, v.location AS venue_location,
            e.starts_at, e.ends_at, e.max_capacity, e.registered_count,
            (e.max_capacity - e.registered_count) AS available_seats,
            e.status, e.created_by, e.created_at, e.updated_at
        FROM events e
        LEFT JOIN categories c ON c.category_id = e.category_id
        LEFT JOIN venues v ON v.venue_id = e.venue_id
        ORDER BY e.created_at DESC, e.event_id DESC
        """
    )


def get_event(event_id):
    event_id = _parse_positive_int(event_id, "event_id")
    return _get_event_or_404(event_id)


def create_event(admin_id, payload):
    title = _require_str(payload, "title", 200)
    description = _optional_str(payload, "description", 5000)
    category_id = _parse_positive_int(payload.get("category_id"), "category_id")
    venue_id = _parse_positive_int(payload.get("venue_id"), "venue_id")
    starts_at = _parse_datetime(payload.get("starts_at"), "starts_at", required=True)
    ends_at = _parse_datetime(payload.get("ends_at"), "ends_at", required=True)
    if ends_at <= starts_at:
        raise AdminServiceError("ends_at must be after starts_at", 400)
    max_capacity = _parse_positive_int(payload.get("max_capacity"), "max_capacity")
    status = _validate_status(payload.get("status", "draft"), ALLOWED_EVENT_STATUSES, "status")

    try:
        with transaction() as cursor:
            # Validate foreign keys explicitly for clearer messages.
            cursor.execute("SELECT category_id FROM categories WHERE category_id = %s", (category_id,))
            if not cursor.fetchone():
                raise AdminServiceError("Category not found", 404)
            cursor.execute("SELECT venue_id, capacity FROM venues WHERE venue_id = %s", (venue_id,))
            venue = cursor.fetchone()
            if not venue:
                raise AdminServiceError("Venue not found", 404)
            if venue.get("capacity") is not None and max_capacity > int(venue["capacity"]):
                raise AdminServiceError("max_capacity cannot exceed venue capacity", 400)

            cursor.execute(
                """
                INSERT INTO events (
                    title, description, category_id, venue_id,
                    starts_at, ends_at, max_capacity, registered_count, status, created_by
                ) VALUES (%s, %s, %s, %s, %s, %s, %s, 0, %s, %s)
                """,
                (
                    title,
                    description,
                    category_id,
                    venue_id,
                    _dt_to_db(starts_at),
                    _dt_to_db(ends_at),
                    max_capacity,
                    status,
                    admin_id,
                ),
            )
            event_id = cursor.lastrowid
        return _get_event_or_404(event_id)
    except AdminServiceError:
        raise
    except Error as err:
        status_code, message = map_db_error(err)
        raise AdminServiceError(message, status_code)


def update_event(event_id, payload):
    event_id = _parse_positive_int(event_id, "event_id")
    if not payload:
        raise AdminServiceError("No fields provided for update", 400)

    try:
        with transaction() as cursor:
            cursor.execute(
                """
                SELECT event_id, title, description, category_id, venue_id,
                       starts_at, ends_at, max_capacity, registered_count, status
                FROM events
                WHERE event_id = %s
                FOR UPDATE
                """,
                (event_id,),
            )
            existing = cursor.fetchone()
            if not existing:
                raise AdminServiceError("Event not found", 404)

            new_title = existing["title"]
            new_description = existing["description"]
            new_category_id = existing["category_id"]
            new_venue_id = existing["venue_id"]
            new_starts_at = existing["starts_at"]
            new_ends_at = existing["ends_at"]
            new_max_capacity = existing["max_capacity"]
            new_status = existing["status"]

            if "title" in payload:
                new_title = _require_str(payload, "title", 200)
            if "description" in payload:
                new_description = _optional_str(payload, "description", 5000)
            if "category_id" in payload:
                new_category_id = _parse_positive_int(payload.get("category_id"), "category_id")
                cursor.execute("SELECT category_id FROM categories WHERE category_id = %s", (new_category_id,))
                if not cursor.fetchone():
                    raise AdminServiceError("Category not found", 404)
            if "venue_id" in payload:
                new_venue_id = _parse_positive_int(payload.get("venue_id"), "venue_id")
                cursor.execute("SELECT venue_id, capacity FROM venues WHERE venue_id = %s", (new_venue_id,))
                venue = cursor.fetchone()
                if not venue:
                    raise AdminServiceError("Venue not found", 404)
            else:
                cursor.execute("SELECT venue_id, capacity FROM venues WHERE venue_id = %s", (new_venue_id,))
                venue = cursor.fetchone()

            if "starts_at" in payload:
                dt = _parse_datetime(payload.get("starts_at"), "starts_at", required=True)
                new_starts_at = _dt_to_db(dt)
            if "ends_at" in payload:
                dt = _parse_datetime(payload.get("ends_at"), "ends_at", required=True)
                new_ends_at = _dt_to_db(dt)

            # Normalize datetimes for comparison when they come from DB as datetime objects
            starts_cmp = new_starts_at
            ends_cmp = new_ends_at
            if hasattr(starts_cmp, "strftime"):
                starts_cmp = starts_cmp.strftime("%Y-%m-%d %H:%M:%S")
            if hasattr(ends_cmp, "strftime"):
                ends_cmp = ends_cmp.strftime("%Y-%m-%d %H:%M:%S")
            if str(ends_cmp) <= str(starts_cmp):
                raise AdminServiceError("ends_at must be after starts_at", 400)

            if "max_capacity" in payload:
                new_max_capacity = _parse_positive_int(payload.get("max_capacity"), "max_capacity")
                if new_max_capacity < int(existing["registered_count"]):
                    raise AdminServiceError(
                        "max_capacity cannot be less than current registered_count",
                        409,
                    )

            if venue and venue.get("capacity") is not None and int(new_max_capacity) > int(venue["capacity"]):
                raise AdminServiceError("max_capacity cannot exceed venue capacity", 400)

            if "status" in payload:
                new_status = _validate_status(payload.get("status"), ALLOWED_EVENT_STATUSES, "status")

            cursor.execute(
                """
                UPDATE events
                SET title = %s,
                    description = %s,
                    category_id = %s,
                    venue_id = %s,
                    starts_at = %s,
                    ends_at = %s,
                    max_capacity = %s,
                    status = %s,
                    updated_at = CURRENT_TIMESTAMP
                WHERE event_id = %s
                """,
                (
                    new_title,
                    new_description,
                    new_category_id,
                    new_venue_id,
                    starts_cmp,
                    ends_cmp,
                    new_max_capacity,
                    new_status,
                    event_id,
                ),
            )

        return _get_event_or_404(event_id)
    except AdminServiceError:
        raise
    except Error as err:
        status_code, message = map_db_error(err)
        if status_code == 409 and getattr(err, "sqlstate", None) == "45000":
            message = getattr(err, "msg", None) or message
        raise AdminServiceError(message, status_code)


def delete_event(event_id):
    event_id = _parse_positive_int(event_id, "event_id")
    existing = _get_event_or_404(event_id)
    try:
        with transaction() as cursor:
            cursor.execute("DELETE FROM events WHERE event_id = %s", (event_id,))
            if cursor.rowcount == 0:
                raise AdminServiceError("Event not found", 404)
        return existing
    except AdminServiceError:
        raise
    except Error as err:
        status_code, message = map_db_error(err)
        if status_code == 409:
            message = "Event cannot be deleted because related records exist; cancel/archive the event instead"
        raise AdminServiceError(message, status_code)

# ---------- Categories ----------

def list_categories():
    return query_all(
        """
        SELECT category_id, category_name, description
        FROM categories
        ORDER BY category_name ASC
        """
    )


def get_category(category_id):
    category_id = _parse_positive_int(category_id, "category_id")
    row = query_one("SELECT category_id, category_name, description FROM categories WHERE category_id = %s", (category_id,))
    if not row:
        raise AdminServiceError("Category not found", 404)
    return row


def create_category(payload):
    category_name = _require_str(payload, "category_name", 100)
    description = _optional_str(payload, "description", 1000)
    try:
        with transaction() as cursor:
            cursor.execute(
                "INSERT INTO categories (category_name, description) VALUES (%s, %s)",
                (category_name, description),
            )
            category_id = cursor.lastrowid
        return query_one("SELECT category_id, category_name, description FROM categories WHERE category_id = %s", (category_id,))
    except Error as err:
        status_code, message = map_db_error(err)
        raise AdminServiceError(message, status_code)


def update_category(category_id, payload):
    category_id = _parse_positive_int(category_id, "category_id")
    if not payload:
        raise AdminServiceError("No fields provided for update", 400)
    existing = query_one("SELECT category_id, category_name, description FROM categories WHERE category_id = %s", (category_id,))
    if not existing:
        raise AdminServiceError("Category not found", 404)
    name = existing["category_name"]
    description = existing["description"]
    if "category_name" in payload:
        name = _require_str(payload, "category_name", 100)
    if "description" in payload:
        description = _optional_str(payload, "description", 1000)
    try:
        with transaction() as cursor:
            cursor.execute(
                "UPDATE categories SET category_name = %s, description = %s WHERE category_id = %s",
                (name, description, category_id),
            )
        return query_one("SELECT category_id, category_name, description FROM categories WHERE category_id = %s", (category_id,))
    except Error as err:
        status_code, message = map_db_error(err)
        raise AdminServiceError(message, status_code)


def delete_category(category_id):
    category_id = _parse_positive_int(category_id, "category_id")
    existing = query_one("SELECT category_id, category_name, description FROM categories WHERE category_id = %s", (category_id,))
    if not existing:
        raise AdminServiceError("Category not found", 404)
    try:
        with transaction() as cursor:
            cursor.execute("DELETE FROM categories WHERE category_id = %s", (category_id,))
            if cursor.rowcount == 0:
                raise AdminServiceError("Category not found", 404)
        return existing
    except Error as err:
        status_code, message = map_db_error(err)
        if status_code == 409:
            message = "Category cannot be deleted because events are using it"
        raise AdminServiceError(message, status_code)


# ---------- Venues ----------

def list_venues():
    return query_all(
        """
        SELECT venue_id, venue_name, location, capacity
        FROM venues
        ORDER BY venue_name ASC
        """
    )


def get_venue(venue_id):
    venue_id = _parse_positive_int(venue_id, "venue_id")
    row = query_one("SELECT venue_id, venue_name, location, capacity FROM venues WHERE venue_id = %s", (venue_id,))
    if not row:
        raise AdminServiceError("Venue not found", 404)
    return row


def create_venue(payload):
    venue_name = _require_str(payload, "venue_name", 150)
    location = _optional_str(payload, "location", 255)
    capacity = _parse_positive_int(payload.get("capacity"), "capacity")
    try:
        with transaction() as cursor:
            cursor.execute(
                "INSERT INTO venues (venue_name, location, capacity) VALUES (%s, %s, %s)",
                (venue_name, location, capacity),
            )
            venue_id = cursor.lastrowid
        return query_one("SELECT venue_id, venue_name, location, capacity FROM venues WHERE venue_id = %s", (venue_id,))
    except Error as err:
        status_code, message = map_db_error(err)
        raise AdminServiceError(message, status_code)


def update_venue(venue_id, payload):
    venue_id = _parse_positive_int(venue_id, "venue_id")
    if not payload:
        raise AdminServiceError("No fields provided for update", 400)
    existing = query_one("SELECT venue_id, venue_name, location, capacity FROM venues WHERE venue_id = %s", (venue_id,))
    if not existing:
        raise AdminServiceError("Venue not found", 404)

    venue_name = existing["venue_name"]
    location = existing["location"]
    capacity = existing["capacity"]
    if "venue_name" in payload:
        venue_name = _require_str(payload, "venue_name", 150)
    if "location" in payload:
        location = _optional_str(payload, "location", 255)
    if "capacity" in payload:
        capacity = _parse_positive_int(payload.get("capacity"), "capacity")
        # Prevent venue capacity below max_capacity of linked events? helpful integrity check.
        row = query_one("SELECT MAX(max_capacity) AS max_event_capacity FROM events WHERE venue_id = %s", (venue_id,))
        max_event_capacity = (row or {}).get("max_event_capacity")
        if max_event_capacity is not None and capacity < int(max_event_capacity):
            raise AdminServiceError("Venue capacity cannot be less than an event's max_capacity using this venue", 409)

    try:
        with transaction() as cursor:
            cursor.execute(
                "UPDATE venues SET venue_name = %s, location = %s, capacity = %s WHERE venue_id = %s",
                (venue_name, location, capacity, venue_id),
            )
        return query_one("SELECT venue_id, venue_name, location, capacity FROM venues WHERE venue_id = %s", (venue_id,))
    except AdminServiceError:
        raise
    except Error as err:
        status_code, message = map_db_error(err)
        raise AdminServiceError(message, status_code)


def delete_venue(venue_id):
    venue_id = _parse_positive_int(venue_id, "venue_id")
    existing = query_one("SELECT venue_id, venue_name, location, capacity FROM venues WHERE venue_id = %s", (venue_id,))
    if not existing:
        raise AdminServiceError("Venue not found", 404)
    try:
        with transaction() as cursor:
            cursor.execute("DELETE FROM venues WHERE venue_id = %s", (venue_id,))
            if cursor.rowcount == 0:
                raise AdminServiceError("Venue not found", 404)
        return existing
    except Error as err:
        status_code, message = map_db_error(err)
        if status_code == 409:
            message = "Venue cannot be deleted because events are using it"
        raise AdminServiceError(message, status_code)


# ---------- Registrations / Attendance ----------

def list_event_registrations(event_id):
    event_id = _parse_positive_int(event_id, "event_id")
    event = _get_event_or_404(event_id)
    rows = query_all(
        """
        SELECT
            r.registration_id,
            r.student_id,
            s.full_name AS student_name,
            s.email AS student_email,
            s.department,
            s.academic_year,
            r.registered_at,
            r.status AS registration_status,
            a.attendance_id,
            a.attendance_status,
            a.marked_at,
            a.marked_by
        FROM registrations r
        JOIN students s ON s.student_id = r.student_id
        LEFT JOIN attendance a ON a.registration_id = r.registration_id
        WHERE r.event_id = %s
        ORDER BY r.registered_at DESC, r.registration_id DESC
        """,
        (event_id,),
    )
    return {"event": event, "registrations": rows}


def mark_attendance(admin_id, registration_id, payload):
    registration_id = _parse_positive_int(registration_id, "registration_id")
    status = _validate_status(payload.get("attendance_status"), ALLOWED_ATTENDANCE_STATUSES, "attendance_status")
    try:
        with transaction() as cursor:
            cursor.execute(
                """
                SELECT r.registration_id, r.student_id, r.event_id, r.status
                FROM registrations r
                WHERE r.registration_id = %s
                FOR UPDATE
                """,
                (registration_id,),
            )
            reg = cursor.fetchone()
            if not reg:
                raise AdminServiceError("Registration not found", 404)
            if reg["status"] != "confirmed":
                raise AdminServiceError("Attendance can only be marked for confirmed registrations", 409)

            cursor.execute(
                "SELECT attendance_id FROM attendance WHERE registration_id = %s FOR UPDATE",
                (registration_id,),
            )
            existing = cursor.fetchone()
            if existing:
                cursor.execute(
                    """
                    UPDATE attendance
                    SET attendance_status = %s, marked_by = %s, marked_at = CURRENT_TIMESTAMP
                    WHERE registration_id = %s
                    """,
                    (status, admin_id, registration_id),
                )
                attendance_id = existing["attendance_id"]
            else:
                cursor.execute(
                    """
                    INSERT INTO attendance (registration_id, attendance_status, marked_by)
                    VALUES (%s, %s, %s)
                    """,
                    (registration_id, status, admin_id),
                )
                attendance_id = cursor.lastrowid

            cursor.execute(
                """
                SELECT a.attendance_id, a.registration_id, a.attendance_status, a.marked_by, a.marked_at,
                       r.student_id, r.event_id
                FROM attendance a
                JOIN registrations r ON r.registration_id = a.registration_id
                WHERE a.attendance_id = %s
                """,
                (attendance_id,),
            )
            return cursor.fetchone()
    except AdminServiceError:
        raise
    except Error as err:
        status_code, message = map_db_error(err)
        if status_code == 409 and getattr(err, "sqlstate", None) == "45000":
            message = getattr(err, "msg", None) or message
        raise AdminServiceError(message, status_code)
