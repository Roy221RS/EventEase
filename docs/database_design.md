# EventEase Database Design

## Scope

EventEase uses MySQL 8.0+ with InnoDB tables. The database stores role accounts,
event metadata, student registrations, attendance, and feedback. The design
supports the many-to-many relationship between students and events through the
`registrations` table.

## Relational mapping

- `students` has many `registrations`; `registrations.student_id` references
  `students.student_id`.
- `admins` creates many `events` through `events.created_by`.
- `admins` may mark many attendance rows through `attendance.marked_by`.
- `categories` has many `events`; `events.category_id` references
  `categories.category_id`.
- `venues` hosts many `events`; `events.venue_id` references `venues.venue_id`.
- `registrations` connects one student to one event. The
  `UNIQUE(student_id, event_id)` constraint preserves one history row per pair.
- `attendance` has a one-to-zero-or-one relationship with `registrations` via
  `attendance.registration_id UNIQUE`.
- `feedback` has a one-to-zero-or-one relationship with `registrations` via
  `feedback.registration_id UNIQUE`.

## Constraints

Primary keys use `INT AUTO_INCREMENT`. Email addresses and category names are
unique. Foreign keys use restricted deletion for core parent records and
`ON UPDATE CASCADE`. Attendance and feedback use cascading deletion because they
depend on a registration row. Check constraints enforce positive venue and event
capacity, non-negative registration counts, event date order, feedback ratings
from 1 to 5, and `registered_count <= max_capacity`.

The `events.status`, `registrations.status`, and `attendance.attendance_status`
columns use ENUM values from the project plan. Important filters have indexes:
event start date, category, status, student, event, and registration status.

## Trigger behavior

### Registration insert

`trg_registration_before_insert` runs before a confirmed registration insert.
It performs one conditional update that requires a published event and an
available seat. `ROW_COUNT()` is checked, and `SIGNAL SQLSTATE '45000'` rejects
the insert when no row is updated. The trigger therefore prevents full, draft,
cancelled, or completed events from receiving confirmed seats.

### Registration status update

`trg_registration_before_update` rejects changes to `student_id` or `event_id`.
A confirmed-to-cancelled update decrements the event counter. A
cancelled-to-confirmed update performs the atomic capacity update and rejects
full or unpublished re-registration. Other status combinations make no counter
change.

The backend should re-register by changing the existing registration from
`cancelled` to `confirmed`, because the unique pair constraint is intentionally
not implemented as an active-row subset.

### Attendance and feedback

`trg_attendance_before_insert` allows attendance only for a confirmed
registration. `trg_feedback_before_insert` allows feedback only when the same
registration is confirmed and has a `present` attendance row. Unique constraints
prevent duplicate attendance or feedback for a registration.

## Normalization

The schema is in third normal form:

- Attributes describe only their table's key.
- Category and venue descriptions/properties are separated from events.
- Students, admins, and registration participants are separate entities.
- Attendance and feedback are separate optional outcomes of a registration.

## SQL concepts demonstrated

The report script demonstrates `INNER JOIN`, `LEFT JOIN`, `COUNT`, `SUM`, `AVG`,
`GROUP BY`, `HAVING`, `NOT EXISTS`, subqueries, conditional aggregation, and
date filtering. The schema demonstrates keys, uniqueness, default values,
check constraints, foreign-key actions, indexes, enum constraints, and
transaction-compatible InnoDB operations.

## Setup

1. Create MySQL 8.0+ database `eventease`.
2. Run `backend/database/schema.sql`.
3. Run `backend/database/triggers.sql`.
4. Run `backend/database/seed.sql`.
5. Run `backend/tests/test_triggers.sql` in an environment with the seed data.

Use `backend/database/reset.sql` only for local development; it drops all
database tables.

## Demo accounts

- Student: `aarav@eventease.edu` / `Student123!`
- Admin: `admin@eventease.edu` / `Admin123!`

The seed stores password hashes, never plaintext passwords.
