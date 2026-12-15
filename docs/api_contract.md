# EventEase API Contract

Base URL during development: `http://localhost:5000/api`

The React app uses one Axios client: `frontend/src/api/client.js`. It sends
`Content-Type: application/json` and, for protected routes,
`Authorization: Bearer <access_token>`. The token is stored in
`localStorage.token`; the role is stored in `localStorage.userRole`.

## Response envelope

Every route returns the same shape:

```json
{
  "success": true,
  "message": "Human-readable message",
  "data": {}
}
```

Errors use the same shape with `success: false`. Common status codes are:

| Code | Meaning |
|---:|---|
| `200` | Read or update succeeded |
| `201` | Resource created / registration or feedback accepted |
| `400` | Missing or invalid request field |
| `401` | Missing, invalid, or expired JWT |
| `403` | Authenticated but wrong role / not the owner |
| `404` | Record not found |
| `409` | Conflict: duplicate, full event, trigger rejection, invalid state |

`datetime` and `date` values are normalized to `YYYY-MM-DD HH:MM:SS`.
Decimals are returned as JSON numbers. `password_hash` is never returned.
`available_seats` is always computed by the backend as
`max_capacity - registered_count`.

## Authentication

| Method | Endpoint | Access | Request | `data` on success |
|---|---|---|---|---|
| `POST` | `/auth/login` | Public | `{ "email": "...", "password": "..." }` | `{ access_token, role, user }` |
| `GET` | `/auth/me` | Logged in | — | Current public user profile and role |

`role` is either `student` or `admin`. The `user` object contains `id`,
`full_name`, `email`, `role`, and for students also `department` and
`academic_year`. Frontend login always stores the role returned by the server,
not the role selected in the UI.

Example login response:

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "access_token": "<jwt>",
    "role": "student",
    "user": {
      "id": 1,
      "full_name": "Aarav Sharma",
      "email": "aarav@eventease.edu",
      "role": "student",
      "department": "Computer Science",
      "academic_year": "2024-2028"
    }
  }
}
```

## Student endpoints

Event browsing is public so students can see the catalog before login; all
`/student/...` endpoints require a student JWT.

| Method | Endpoint | Query / body | Purpose |
|---|---|---|---|
| `GET` | `/events` | `q`, `category_id`, `starts_after`, `ends_before` | List published events |
| `GET` | `/events/<event_id>` | — | Published event detail and available seats |
| `GET` | `/student/registrations` | — | Current student's registrations with attendance/feedback fields |
| `POST` | `/student/registrations` | `{ "event_id": 1 }` | Register, or reactivate a cancelled row |
| `PATCH` | `/student/registrations/<id>/cancel` | — | Cancel own confirmed registration |
| `POST` | `/student/registrations/<id>/feedback` | `{ "rating": 5, "comments": "..." }` | Submit feedback after present attendance |

Event list/detail rows contain:
`event_id`, `title`, `description`, `category_id`, `category_name`, `venue_id`,
`venue_name`, `venue_location`, `starts_at`, `ends_at`, `max_capacity`,
`registered_count`, `available_seats`, `status`, `created_by`, `created_at`,
`updated_at`.

Registration rows contain:
`registration_id`, `student_id`, `event_id`, `event_title`, `registered_at`,
`registration_status`, `event_status`, `max_capacity`, `registered_count`,
`available_seats`, `category_name`, `venue_name`, plus optional
`attendance_status`, `feedback_id`, `feedback_rating`, and `feedback_comments`.

Notable errors:

- Duplicate or full registration: `409`
- Feedback without present attendance: `409`
- Cancelling or giving feedback on another student's registration: `403`
- Invalid `rating` (not 1–5): `400`

## Admin endpoints

All admin endpoints require an admin JWT.

| Method | Endpoint | Request | Purpose |
|---|---|---|---|
| `GET` | `/admin/dashboard` | — | `totals` and `upcoming_events` |
| `GET` | `/admin/reports` | — | Six report datasets |
| `GET` | `/admin/events` | — | All events (including drafts/completed) |
| `POST` | `/admin/events` | Event payload | Create event |
| `GET` | `/admin/events/<id>` | — | Event detail |
| `PATCH` | `/admin/events/<id>` | Partial event payload | Update event |
| `DELETE` | `/admin/events/<id>` | — | Delete event only when no history blocks it |
| `GET` | `/admin/categories` | — | List categories |
| `POST` | `/admin/categories` | `{ "category_name": "...", "description": "..." }` | Create category |
| `PATCH` | `/admin/categories/<id>` | Partial category payload | Update category |
| `DELETE` | `/admin/categories/<id>` | — | Delete category (blocked while events use it) |
| `GET` | `/admin/venues` | — | List venues |
| `POST` | `/admin/venues` | `{ "venue_name": "...", "location": "...", "capacity": 100 }` | Create venue |
| `PATCH` | `/admin/venues/<id>` | Partial venue payload | Update venue |
| `DELETE` | `/admin/venues/<id>` | — | Delete venue (blocked while events use it) |
| `GET` | `/admin/events/<id>/registrations` | — | `{ event, registrations }` for one event |
| `POST` | `/admin/registrations/<id>/attendance` | `{ "attendance_status": "present" }` | Upsert attendance |

Event create/update fields:
`title`, `description`, `category_id`, `venue_id`, `starts_at`, `ends_at`,
`max_capacity`, and `status` (`draft`, `published`, `completed`, `cancelled`).
Datetimes are ISO strings such as `2027-01-10T07:00:00`.

Validation rules enforced by the backend:

- `max_capacity` must be a positive integer and cannot exceed venue capacity.
- Updating `max_capacity` below the current `registered_count` returns `409`.
- `ends_at` must be after `starts_at`.
- Attendance status must be `present` or `absent`; it is rejected for cancelled
  registrations.

`/admin/reports` returns:

- `popular_events`
- `registrations_by_department`
- `attendance_percentage`
- `average_feedback`
- `upcoming_events_with_remaining_seats`
- `events_with_no_registrations`

## Frontend consumption notes

- Use `getMessage(error)` from `frontend/src/utils/formatters.js` for readable
  server errors.
- Use `formatDateTime()` / `formatDate()` for all `starts_at`, `ends_at`, and
  `registered_at` values.
- A `401` from any non-auth endpoint clears the stored session and returns the
  user to `/login`.
- Role protection is enforced in the browser by `ProtectedRoute.jsx` and again
  on every protected API route by the Flask `role_required` guard.
