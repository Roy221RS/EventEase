# EventEase QA and Demo Checklist

Validated on **2026-12-15** against the loaded MySQL 8.0 demo database, Flask API, and React app. This file maps `plan.md` Sections 10–11 to the evidence collected during final integration.

## Verification snapshot

| Check | Result | Evidence |
|---|---|---|
| Backend unit/integration tests | PASS | `14 passed` from `pytest tests/test_auth.py tests/test_student_flows.py tests/test_admin_flows.py` |
| Database trigger suite | PASS | `ALL TESTS PASSED`, `16/16` from `backend/tests/test_triggers.sql` |
| Direct database constraint checks | PASS | `DB_QA_PASS`: InnoDB, keys, indexes, duplicate/invalid inserts, counter invariant, seed counts |
| API end-to-end QA | PASS | `API_QA_PASS`: auth, roles, CRUD, capacity guard, search/filter, registration, attendance, reports |
| Feedback end-to-end QA | PASS | `FEEDBACK_QA_PASS`: registration → attendance → feedback → MySQL → registration history |
| Browser walkthrough | PASS | Student and admin login, every protected page, invalid-token redirect |
| Empty state / mobile check | PASS | No-match search message, cleared-search recovery, mobile sidebar opens |
| Frontend lint | PASS | `npm run lint` produced no errors |
| Frontend production build | PASS | `npm run build` completed successfully |
| Service health | PASS | `GET /api/health` → `200`; `GET /login` → `200` |

The build emits a non-blocking Vite advisory that one bundle is larger than 500 kB. There are no lint or test failures.

## Section 10 — Definition of done

### Database and trigger tests

- [x] **All tables are InnoDB and primary/foreign keys are present.** `DB_QA_PASS` confirmed eight InnoDB tables, eight primary keys, and FK counts of `events=3`, `registrations=2`, `attendance=2`, `feedback=1`. Planned indexes (`idx_events_starts_at`, `idx_events_category`, `idx_events_status`, `idx_registrations_student`, `idx_registrations_event`, `idx_registrations_status`) exist.
- [x] **Duplicate student email and duplicate category name are rejected.** Direct inserts returned MySQL errno `1062` and were rolled back.
- [x] **Invalid foreign-key references are rejected.** Inserting an event with `category_id = 999999` returned errno `1452`.
- [x] **A student can register for a published event with available seats.** Trigger suite: “Successful registration reserves a seat”; API QA registered for event 9.
- [x] **Registration is rejected when the event is full or not published.** Trigger suite: “Full event registration is rejected” and “Draft event registration is rejected”, both via `SIGNAL SQLSTATE '45000'`. Event 8 is full; event 12 is a draft.
- [x] **A student cannot register twice for the same event.** Trigger suite confirmed unique-key errno `1062` with the counter increment rolled back; API QA returned a readable `409`.
- [x] **Cancelling a confirmed registration decrements `registered_count`.** Trigger suite: “Confirmed cancellation decrements counter”.
- [x] **Re-registering a cancelled registration increments the count only if a seat is available.** Trigger suite covered both acceptance and rejection paths.
- [x] **Attendance cannot be recorded for a cancelled registration.** Trigger suite and API QA both returned a rejection.
- [x] **Feedback cannot be submitted without a `present` attendance record.** Trigger suite covered no attendance and absent attendance; API QA returned a readable `409`.
- [x] **`registered_count` matches the number of confirmed registrations for every event.** Trigger suite and direct DB check both reported zero mismatches.

### Application tests

- [x] **Student and admin can log in with separate roles.** API and browser QA logged in as `aarav@eventease.edu` and `admin@eventease.edu`; `/auth/me` restored each profile, including after refresh.
- [x] **A student cannot access admin endpoints.** API QA returned `403` for `/admin/dashboard`; admin was rejected from `/student/registrations`. Browser role guards redirect to the correct portal.
- [x] **An admin can create and edit an event.** API QA created, patched, verified, and deleted a temporary event.
- [x] **An admin cannot set `max_capacity` below the current registered count.** Patching event 7 below its `registered_count` returned `409`; a follow-up read confirmed the original capacity was unchanged.
- [x] **Student event search and category filter work.** API QA: `q=Yoga` found event 10; `category_id=5` returned only category 5; a no-match query returned `[]`. Browser QA confirmed the empty-state message and recovery.
- [x] **Student registration, cancellation, history, and feedback work.** API QA covered register → duplicate rejection → cancel → re-register; feedback QA covered attendance → feedback → MySQL → registration history.
- [x] **Admin can view registrations and mark attendance.** Browser QA opened Registrations and Attendance; API QA listed event registrations, toggled attendance, restored it, and rejected attendance on a cancelled row.
- [x] **Dashboard and reports use real SQL query results.** Browser QA loaded both pages without API errors; API QA confirmed `totals`, `upcoming_events`, and all six report datasets: `popular_events`, `registrations_by_department`, `attendance_percentage`, `average_feedback`, `upcoming_events_with_remaining_seats`, `events_with_no_registrations`.
- [x] **Empty states and common API errors display readable messages.** Browser QA checked the empty event state and mobile menu; API QA checked readable `400`, `401`, `403`, `404`, and `409` responses.

### Demo readiness

- [x] **Seed data makes all dashboard reports meaningful.** Current seed: 15 students, 2 admins, 12 events, 32 registrations, 18 attendance rows, 12 feedback rows.
- [x] **One event has spare seats; one event is nearly full or full.** Event 7 has 2/30, event 9 has 0/40, event 10 has 1/25, and event 8 is full at 5/5. Event 12 is a draft.
- [x] **The ER diagram is available and the many-to-many relationship can be explained.** See `docs/er_diagram.png` and `docs/database_design.md`; students and events are linked through `registrations`.
- [x] **Each trigger can be opened and explained in MySQL.** See `backend/database/triggers.sql`; the 16-case suite supplies per-trigger evidence.
- [x] **Successful and rejected full-capacity registrations can be demonstrated.** Use event 9 for success and event 8 for rejection.
- [x] **At least three report queries and the constraints can be explained.** See `docs/dbms_demo_queries.sql` and the six datasets returned by `/admin/reports`.
- [x] **The app runs from the README instructions.** `README.md` documents MySQL/Docker setup, `.env`, backend, frontend, tests, and demo accounts.

## Section 11 — Suggested demonstration flow

Use these accounts:

| Role | Email | Password |
|---|---|---|
| Student | `aarav@eventease.edu` | `Student123!` |
| Admin | `admin@eventease.edu` | `Admin123!` |

1. **Log in as a student and browse/filter upcoming events.**
   Open `http://localhost:5173/login`, choose Student, and sign in. Use **Browse Events**, type `Yoga`, and show event 10. Clear the search and filter by category to show the same data from `/events`.

2. **Open an event and show available seats.**
   Event 10 (`Sunrise Yoga`) shows `25` capacity, `1` registered, and `24` available seats. Supporting SQL:

   ```sql
   SELECT event_id, title, max_capacity, registered_count,
          max_capacity - registered_count AS available_seats
   FROM events WHERE event_id = 10;
   ```

3. **Register and show the database effect.**
   Register Aarav for event 9 (`Campus Open Mic`), then show the new row and the counter:

   ```sql
   SELECT registration_id, student_id, event_id, status
   FROM registrations WHERE event_id = 9;

   SELECT event_id, registered_count, max_capacity
   FROM events WHERE event_id = 9;
   ```

   The app calls `POST /api/student/registrations`; the `BEFORE INSERT` trigger performs the atomic seat reservation.

4. **Try registering when an event is full.**
   Use event 8 (`Career Resume Clinic`, `5/5`). The API returns `409` and the trigger raises `SQLSTATE '45000'`; show the “Full event registration is rejected” row in the trigger suite.

5. **Cancel, then re-register.**
   Cancel event 9 in **My Registrations** and show `registered_count` decrement. Re-register and show it increment again using the same `registration_id`. The unique key `(student_id, event_id)` prevents a duplicate row.

6. **Log in as an admin and manage the system.**
   Sign in as admin, create/edit an event, open **Categories** and **Venues**, then use **Registrations** and **Attendance** for event 1. Mark or change attendance and show the `attendance` row. Try reducing event 7's `max_capacity` below its registered count to show the `409` application guard.

7. **Submit feedback and show it in the database.**
   For a confirmed registration with `present` attendance, submit feedback in the student portal or use `POST /api/student/registrations/<id>/feedback`. Show the `feedback` row:

   ```sql
   SELECT f.feedback_id, f.registration_id, f.rating, f.comments, f.submitted_at
   FROM feedback f ORDER BY f.feedback_id DESC LIMIT 5;
   ```

   Final QA submitted feedback end to end, verified it in MySQL and in `/student/registrations`, then removed the temporary QA rows. Seed counts are restored.

8. **Open analytics and explain the SQL.**
   Show **Dashboard** and **Reports**, then walk through `docs/dbms_demo_queries.sql`. Point out joins, `COUNT`, `AVG`, `GROUP BY`, remaining-seat arithmetic, and the `HAVING`/subquery patterns behind popular events and no-registration reports.

**Evaluation emphasis:** present the relational schema, foreign keys, constraints, triggers, transactions, and SQL reports—not only the website. `backend/tests/test_triggers.sql` is the quickest way to show every database rule passing.

## Final database state

After all QA cleanup: events `12`, registrations `32`, attendance `18`, feedback `12`, and `0` counter mismatches.
