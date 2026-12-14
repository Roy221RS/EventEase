# EventEase — DBMS CCA Project Plan

> **Project:** EventEase – Student Event Management System  
> **Team size:** 3 members  
> **Primary objective:** Demonstrate relational database design, SQL queries, constraints, transactions, and database triggers through a working web application.

---

## 1. Project overview

EventEase is a web application where students can discover college events, register for them, cancel registrations, view their registration history, and submit feedback after attending. Administrators can create and manage events, categories, and venues, view registrations, record attendance, and inspect event statistics.

The application has two role-based interfaces:

- **Student Portal:** Browse/search events, view event details and available seats, register/cancel, view registrations, and submit feedback.
- **Admin Portal:** Manage events, categories, and venues; view registered students; mark attendance; and view reports/analytics.

### Main project goals

1. Build a properly normalized relational database with primary keys, foreign keys, unique constraints, and check constraints.
2. Implement meaningful MySQL triggers that enforce business rules at the database level.
3. Use joins, aggregate functions, subqueries, grouping, and transactions in real application features.
4. Keep frontend, backend, and database work modular so all three members can work in parallel.

### Out of scope for CCA V1

Payment processing, email/SMS notifications, QR scanning, public event hosting, and complex deployment are not required. They can be added only after the core application works.

---

## 2. Fixed technology stack

Use the same stack throughout the project. Do not introduce another framework or database without discussing it with the entire team.

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React + Vite (JavaScript) | Student and admin interfaces |
| Styling | Tailwind CSS | Responsive UI and reusable styling |
| Routing | React Router | Student/admin page navigation |
| HTTP client | Axios | Calls to the Flask API |
| Charts | Recharts | Admin analytics charts |
| Backend | Python + Flask | REST API and application logic |
| Authentication | Flask-JWT-Extended | Role-aware login and protected API routes |
| Database | MySQL 8.0+ | Relational database, constraints, and triggers |
| Database driver | mysql-connector-python | Connect Flask to MySQL |
| Password hashing | Werkzeug security utilities | Store password hashes, never plain-text passwords |
| Configuration | python-dotenv + `.env` | Local environment configuration |
| Version control | Git + GitHub | Parallel development and integration |

**Important DBMS choice:** Use MySQL, not SQLite. The project depends on MySQL triggers and relational constraints. Use InnoDB tables so transactions and foreign keys work correctly.

### Why we are not using an ORM

Use `mysql-connector-python` and explicit SQL queries for this CCA project. This makes the schema, joins, constraints, transactions, and triggers visible and easier to explain during evaluation. Keep SQL in the backend database/service layer; do not write SQL in React.

---

## 3. Database design

### 3.1 Tables and columns

The following is the agreed initial schema. The database member should implement it in `backend/database/schema.sql`. Discuss any schema change with the whole team before changing API code.

| Table | Columns | Purpose |
|---|---|---|
| `students` | `student_id` PK, `full_name`, `email` UNIQUE, `password_hash`, `department`, `academic_year`, `created_at` | Student accounts |
| `admins` | `admin_id` PK, `full_name`, `email` UNIQUE, `password_hash`, `created_at` | Admin accounts |
| `categories` | `category_id` PK, `category_name` UNIQUE, `description` | Event categories |
| `venues` | `venue_id` PK, `venue_name`, `location`, `capacity` | College venues |
| `events` | `event_id` PK, `title`, `description`, `category_id` FK, `venue_id` FK, `starts_at`, `ends_at`, `max_capacity`, `registered_count`, `status`, `created_by` FK, `created_at`, `updated_at` | Event details and capacity |
| `registrations` | `registration_id` PK, `student_id` FK, `event_id` FK, `registered_at`, `status` | Student-event registrations |
| `attendance` | `attendance_id` PK, `registration_id` FK UNIQUE, `attendance_status`, `marked_by` FK, `marked_at` | Attendance for a registration |
| `feedback` | `feedback_id` PK, `registration_id` FK UNIQUE, `rating`, `comments`, `submitted_at` | Feedback submitted by an attendee |

**Recommended data rules:**

- Use `INT AUTO_INCREMENT` primary keys unless the team has a strong reason not to.
- Use `VARCHAR` for names/emails and `TEXT` for longer descriptions/comments.
- Store event dates as `DATETIME` (`starts_at`, `ends_at`).
- `events.status`: `draft`, `published`, `cancelled`, or `completed`.
- `registrations.status`: `confirmed` or `cancelled`.
- `attendance.attendance_status`: `present` or `absent`.
- `events.max_capacity` must be greater than zero; `registered_count` must never be negative.
- `feedback.rating` must be between 1 and 5.
- Add `UNIQUE(student_id, event_id)` to `registrations` to prevent duplicate active/history rows for the same student and event.
- Add indexes on commonly filtered fields such as `events.starts_at`, `events.category_id`, `registrations.student_id`, and `registrations.event_id`.
- Use appropriate `ON DELETE` rules. Prefer restricting deletion of events/students that have registration history. Admins should normally cancel or archive events instead of deleting records with history.

### 3.2 Relationships

```text
categories  1 ─────── * events * ─────── 1 venues
                         |
                         | 1
                         |
                         *
                    registrations
                         *
                         |
                         | 1
                      students

registrations 1 ───── 0..1 attendance
registrations 1 ───── 0..1 feedback
admins       1 ─────── * events  (created_by)
admins       1 ─────── * attendance (marked_by)
```

The central many-to-many relationship is **students ↔ events**, implemented through `registrations`.

### 3.3 Required triggers

Implement and test these in `backend/database/triggers.sql`. Triggers are part of the database layer, not frontend logic.

| Trigger | Timing | Required behaviour |
|---|---|---|
| Capacity enforcement | `BEFORE INSERT` on `registrations` | Atomically increase `events.registered_count` only if the event is published and has a free seat. Otherwise reject the insert using `SIGNAL SQLSTATE '45000'`. |
| Registration status/counter maintenance | `BEFORE UPDATE` on `registrations` | When a registration changes from `confirmed` to `cancelled`, decrement the event count. When it changes back to `confirmed`, reserve a seat only if capacity is available. Reject changes to the registration's `student_id` or `event_id`. |
| Attendance validation | `BEFORE INSERT` on `attendance` | Reject attendance for a registration whose status is not `confirmed`. |
| Feedback eligibility (recommended) | `BEFORE INSERT` on `feedback` | Accept feedback only when the linked registration has a `present` attendance record. The unique constraint on `registration_id` prevents duplicate feedback. |

**Concurrency note for the capacity trigger:** Do not implement capacity as only `SELECT COUNT(*)` followed by an insert. Use one conditional atomic update, conceptually:

```sql
UPDATE events
SET registered_count = registered_count + 1
WHERE event_id = NEW.event_id
  AND status = 'published'
  AND registered_count < max_capacity;
```

Check `ROW_COUNT()`. If it is zero, raise an error with `SIGNAL SQLSTATE '45000'`. Only perform the seat increment when `NEW.status = 'confirmed'`; new registrations should default to `confirmed`. This protects the seat counter when two students attempt to take the last seat at nearly the same time. Ensure the trigger update and registration statement use InnoDB so they roll back together if the statement fails.

**Re-registration rule:** Because `(student_id, event_id)` is unique, a student who cancelled should be re-registered by updating the existing row from `cancelled` to `confirmed`, not by inserting a second row. The status/counter trigger must handle that transition.

### 3.4 SQL concepts to demonstrate

Make sure the final application and demo include examples of:

- `PRIMARY KEY`, `FOREIGN KEY`, `UNIQUE`, `NOT NULL`, `CHECK`, and `DEFAULT` constraints.
- `INNER JOIN` and `LEFT JOIN` across multiple tables.
- `COUNT`, `AVG`, `GROUP BY`, and `HAVING`.
- Subqueries (for example, events with registrations above the average).
- Transactions for registration/cancellation flows where multiple database operations are required.
- All required triggers, including successful and rejected test cases.

### 3.5 Reports to include

1. Most popular events by confirmed registrations.
2. Registrations grouped by department.
3. Attendance percentage for each completed event.
4. Average feedback rating for each event.
5. Upcoming published events with remaining seats.
6. Events with no registrations.

---

## 4. Three-member task allocation — one owner per layer

**Important team rule: one person owns the complete frontend, one person owns the complete backend, and one person owns the complete database.** Do not split student/admin features across different members. This keeps the UI consistent, prevents duplicated code, and makes integration predictable.

### Member 1 — Complete Frontend Owner (React)

**Primary ownership:** Every frontend page, component, layout, route, styling decision, and API integration. Member 1 does not implement Flask routes or SQL.

**Tasks**

- Set up React + Vite, Tailwind CSS, React Router, Axios, and Recharts.
- Establish the visual system before building individual pages: colors, typography, spacing, buttons, forms, cards, tables, badges, modals, and responsive breakpoints.
- Build the shared application shell, navigation, protected routes, login screen, and role-based redirects.
- Build the complete Student Portal: home/upcoming events, browse/search/filter, event details, registration/cancellation, My Registrations, and feedback form.
- Build the complete Admin Portal: dashboard, event CRUD, category management, venue management, registrant list, attendance marking, and reports/charts.
- Create one shared Axios client in `frontend/src/api/client.js`. All pages must call the backend through this client; do not create separate Axios instances.
- Handle loading, empty, success, validation, authentication, and server-error states consistently.
- Use the agreed API contract exactly. When the backend is not ready, use temporary mock data behind a clearly isolated service/mock file, then remove it and connect the real API before final testing.
- Test all pages at desktop and mobile widths and ensure student/admin interfaces feel like one product.

**Owned files:**

```text
frontend/**
```

**Deliverable:** A complete, consistent React application for both roles, connected to the agreed API. Member 1 owns all frontend changes, including shared components and routing, so no other member should independently create or redesign frontend files.

### Member 2 — Complete Backend Owner (Flask + REST API)

**Primary ownership:** Every Flask endpoint, authentication flow, business rule, SQL query used by the app, and backend integration. Member 2 does not create React pages or modify database schema/triggers independently.

**Tasks**

- Set up the Flask app factory, configuration, database connection helper, blueprint registration, common response/error handling, and `requirements.txt`.
- Implement login and `/auth/me`, password verification, JWT generation, and role-based protection for student/admin endpoints.
- Implement all student endpoints: event listing/details, search/filter, registrations, cancellation/re-registration, and feedback.
- Implement all admin endpoints: dashboard, event/category/venue management, registered-student list, attendance marking, and reports.
- Implement business validation that belongs in the application layer: request validation, date checks, admin permissions, and preventing event capacity from being reduced below current registrations.
- Use parameterized SQL with `mysql-connector-python`; never concatenate user input into SQL.
- Use transactions for multi-step operations where needed. Let database triggers enforce the final capacity/attendance/feedback rules as specified in the DB design.
- Integrate Member 3's schema and trigger scripts without silently changing them. Raise proposed schema changes with both teammates first.
- Provide stable JSON response shapes and HTTP status codes exactly as defined in the API contract.
- Add backend tests for authentication, role permissions, endpoint behaviour, and error cases.

**Owned files:**

```text
backend/app/**
backend/run.py
backend/requirements.txt
backend/tests/test_auth.py
backend/tests/test_student_flows.py
backend/tests/test_admin_flows.py
```

**Deliverable:** A complete Flask API used by both portals, with working authentication, database connectivity, student/admin workflows, reports, and backend tests.

### Member 3 — Database Owner (MySQL + DBMS Evidence)

**Primary ownership:** Relational schema, ER diagram, constraints, indexes, triggers, seed data, database test cases, and DBMS demonstration evidence. Member 3 does not implement Flask endpoints or React pages.

**Tasks**

- Finalize the ER diagram and relational mapping with the whole team before implementation.
- Create and maintain `schema.sql`, `triggers.sql`, `seed.sql`, and `reset.sql`.
- Implement all eight tables, primary/foreign keys, unique/check constraints, defaults, indexes, and InnoDB configuration.
- Implement the required triggers for capacity enforcement, registration cancellation/re-registration, attendance validation, and feedback eligibility.
- Create realistic seed data covering multiple categories, venues, students, admins, upcoming/past events, available/full events, registrations, attendance, and feedback.
- Prepare and run SQL tests for valid/invalid registration, full event rejection, duplicate registration, cancellation, re-registration, attendance restrictions, and feedback restrictions.
- Verify that `events.registered_count` always matches the number of confirmed registrations.
- Prepare canonical SQL examples for the required reports: popular events, registrations by department, attendance percentage, average feedback, remaining seats, and events with no registrations. Share the tested queries with Member 2 for use in the API.
- Document the schema, relationships, trigger logic, and SQL concepts for the CCA viva/demo.
- Coordinate database changes with Member 2 before modifying table or column names used by the API.

**Owned files:**

```text
backend/database/**
backend/tests/test_triggers.sql
docs/er_diagram.png
docs/database_design.md
docs/dbms_demo_queries.sql
```

**Deliverable:** A normalized, tested MySQL database with working triggers, realistic seed data, ER diagram, report-query examples, and clear DBMS viva/demo material.

### Handoffs between members

| From | Must provide | To |
|---|---|---|
| Member 3 → Member 2 | Final schema, trigger scripts, seed data, tested report SQL, DB connection details | Backend |
| Member 2 → Member 1 | Working API, endpoint documentation, sample success/error JSON, authentication details | Frontend |
| Member 1 → Member 2 | Final screens/flows, exact UI data needs, frontend integration bugs | Backend |
| All three | Proposed schema/API changes before implementation | Whole team |

**Ownership boundary:** Member 1 owns everything under `frontend/`; Member 2 owns Flask code under `backend/app/`, `backend/run.py`, dependencies, and API tests; Member 3 owns SQL files under `backend/database/`, trigger tests, and DBMS documentation. Shared files such as `README.md`, `plan.md`, and `docs/api_contract.md` are changed only through team agreement. No one should create a second API client, second database helper, or parallel version of the same component.

---

## 5. Project folder structure

Create this structure in the GitHub repository. Keep the same names so that imports and integration remain predictable.

```text
eventease/
├── README.md
├── plan.md
├── .gitignore
├── .env.example
│
├── backend/
│   ├── requirements.txt
│   ├── run.py
│   ├── app/
│   │   ├── __init__.py
│   │   ├── config.py
│   │   ├── db.py
│   │   ├── blueprints/
│   │   │   ├── __init__.py
│   │   │   ├── auth/
│   │   │   │   └── routes.py
│   │   │   ├── student/
│   │   │   │   └── routes.py
│   │   │   └── admin/
│   │   │       └── routes.py
│   │   ├── services/
│   │   │   ├── student_service.py
│   │   │   └── admin_service.py
│   │   └── utils/
│   │       ├── auth.py
│   │       └── responses.py
│   ├── database/
│   │   ├── schema.sql
│   │   ├── triggers.sql
│   │   ├── seed.sql
│   │   └── reset.sql
│   └── tests/
│       ├── test_auth.py
│       ├── test_student_flows.py
│       ├── test_admin_flows.py
│       └── test_triggers.sql
│
├── frontend/
│   ├── package.json
│   ├── index.html
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── api/
│       │   └── client.js
│       ├── components/
│       │   ├── common/
│       │   ├── events/
│       │   └── admin/
│       ├── layouts/
│       │   ├── StudentLayout.jsx
│       │   └── AdminLayout.jsx
│       ├── pages/
│       │   ├── auth/
│       │   ├── student/
│       │   └── admin/
│       ├── routes/
│       │   └── ProtectedRoute.jsx
│       └── utils/
│           └── formatters.js
│
└── docs/
    ├── er_diagram.png
    ├── database_design.md
    ├── dbms_demo_queries.sql
    ├── api_contract.md
    └── demo_checklist.md
```

**Folder ownership:** Member 1 owns all of `frontend/`. Member 2 owns all Flask application code, backend configuration, dependencies, and API tests. Member 3 owns `backend/database/`, SQL trigger tests, and database documentation. Member 2 creates and maintains the Flask foundation and authentication; Member 1 creates and maintains all React wiring, layouts, routes, and the single Axios client. Do not split student/admin UI or student/admin backend ownership between different people.

---

## 6. API contract — agree on this before building UI

Base URL during development: `http://localhost:5000/api`

All protected requests use:

```http
Authorization: Bearer <access_token>
Content-Type: application/json
```

### 6.1 Authentication — Member 2 implements

| Method | Endpoint | Access | Request / purpose |
|---|---|---|---|
| `POST` | `/auth/login` | Public | `{ "email": "...", "password": "..." }`; returns access token and role |
| `GET` | `/auth/me` | Logged in | Returns current user's basic profile and role |

For the CCA demo, seed one student and one admin account. Do not provide public admin registration. Student registration/sign-up can be added only if time permits.

### 6.2 Student endpoints — Member 2 implements; Member 1 consumes

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/events` | List published events; support optional `q`, `category_id`, and date filters |
| `GET` | `/events/<event_id>` | Event details and available seats |
| `GET` | `/student/registrations` | Current student's registrations |
| `POST` | `/student/registrations` | Register or reactivate a cancelled registration; body: `{ "event_id": 1 }` |
| `PATCH` | `/student/registrations/<registration_id>/cancel` | Cancel the current student's registration |
| `POST` | `/student/registrations/<registration_id>/feedback` | Submit feedback; body: `{ "rating": 5, "comments": "..." }` |

### 6.3 Admin endpoints — Member 2 implements; Member 1 consumes

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/admin/dashboard` | Dashboard totals and summary statistics |
| `GET`, `POST` | `/admin/events` | List events / create event |
| `GET`, `PATCH`, `DELETE` | `/admin/events/<event_id>` | View, update, or safely remove/cancel an event |
| `GET`, `POST`, `PATCH`, `DELETE` | `/admin/categories` and `/admin/categories/<category_id>` | Category management |
| `GET`, `POST`, `PATCH`, `DELETE` | `/admin/venues` and `/admin/venues/<venue_id>` | Venue management |
| `GET` | `/admin/events/<event_id>/registrations` | View registered students for an event |
| `POST` | `/admin/registrations/<registration_id>/attendance` | Mark attendance; body: `{ "attendance_status": "present" }` |
| `GET` | `/admin/reports` | Return report data for the dashboard |

### 6.4 Standard response format

Use a consistent JSON response shape so frontend code does not need separate handling for every route.

Success:

```json
{
  "success": true,
  "message": "Registration successful",
  "data": {}
}
```

Error:

```json
{
  "success": false,
  "message": "Event is full",
  "data": null
}
```

Use appropriate HTTP status codes: `200` for success, `201` for creation, `400` for invalid input, `401` for unauthenticated, `403` for wrong role, `404` for missing records, and `409` for conflicts such as a full event or duplicate registration.

**API rules:**

- Frontend must not send a trusted `student_id` or `admin_id`; derive identity from the JWT.
- Use `snake_case` for JSON field names to match the database.
- Return event `available_seats = max_capacity - registered_count` from the backend.
- Never return `password_hash` in API responses.
- If a route or payload needs to change, update `docs/api_contract.md` and tell the other two members before merging.

---

## 7. Integration rules and Git workflow

### Repository workflow

- `main`: stable version suitable for demo; do not commit unfinished work directly.
- `develop`: shared integration branch.
- Each member works on a feature branch, for example:
  - `feature/frontend` (Member 1)
  - `feature/backend` (Member 2)
  - `feature/database` (Member 3)
- Open a pull request into `develop`; at least one other member reviews it.
- Merge to `main` only after the end-to-end checklist passes.

### Rules that prevent integration conflicts

1. **Freeze the database schema and API contract before parallel implementation.** Changes require team agreement.
2. Each member edits only their owned layer: Member 1 = all frontend, Member 2 = all Flask/backend, Member 3 = database and DBMS documentation. Do not create duplicate API clients, database helpers, or authentication logic.
3. Member 1 must route every frontend API call through the single `frontend/src/api/client.js` client. Member 2 must keep the API contract stable and document any agreed change.
4. All backend routes (owned by Member 2) use the shared connection/helper in `backend/app/db.py` and return the agreed JSON format. Database scripts and triggers (owned by Member 3) remain in `backend/database/`.
5. Use parameterized SQL (`%s` placeholders with connector parameters), never string interpolation for user-provided values.
6. Keep database credentials in a local `.env` file. Commit `.env.example`, never `.env`.
7. Do not rename API endpoints or JSON fields casually; notify the team first.
8. Every feature branch must include a short note on how to run/test the feature.
9. Pull `develop` before starting work each day and resolve conflicts in the feature branch, not directly in `main`.

### Naming conventions

- Database: `snake_case` table/column names is preferred. If the team keeps the table names capitalized as shown in the schema table, be consistent everywhere; do not mix styles. **Recommended final choice:** lowercase table names (`students`, `admins`, `categories`, `venues`, `events`, `registrations`, `attendance`, `feedback`) and `snake_case` columns.
- Python: `snake_case` functions and variables; `PascalCase` classes.
- React components/files: `PascalCase.jsx`; variables/functions: `camelCase`.
- API paths: lowercase plural nouns.

---

## 8. Suggested development schedule

Adjust the day labels to your actual CCA deadline, but preserve the order. The team should freeze the schema and API contract before full parallel implementation.

| Phase | Member 1 — Frontend | Member 2 — Backend | Member 3 — Database | Exit condition |
|---|---|---|---|---|
| **Phase 1 — Agree and scaffold** | Confirm student/admin screens, create React/Vite app, define design system and route map | Create Flask skeleton, agree API contract and JSON response format | Finalize ER diagram/schema draft, table/column names, and trigger plan | All three agree on schema, endpoints, UI flows, and ownership |
| **Phase 2 — Foundation** | Build shared layouts, navigation, login screen, reusable components, Axios client | Implement Flask app, DB connection, auth/JWT, role guards, and health endpoint | Implement schema, constraints, indexes, triggers, and seed data | Frontend runs; backend connects to MySQL; schema/triggers execute cleanly |
| **Phase 3 — Core features** | Build complete student and admin pages against agreed API contract (mock only where endpoint is pending) | Implement all student/admin endpoints and SQL queries | Test trigger edge cases and prepare verified report SQL | Student and admin workflows work against the same database |
| **Phase 4 — Integration** | Replace mocks with real API calls; fix UI/API handling and responsive issues | Fix endpoint bugs, validation, transactions, role checks, and backend tests | Validate final database counts, trigger behaviour, report results, and seed data | End-to-end flows work without mocked core data |
| **Phase 5 — CCA preparation** | Polish consistent UI and prepare student/admin walkthrough | Stabilize API, fix final bugs, explain backend logic | Finalize ER diagram, trigger demos, SQL queries, and DBMS viva notes | All members can explain the whole system and demonstrate their layer |

**Integration checkpoints:**

1. End of Phase 1: freeze table names, columns, endpoint paths, request bodies, and response shapes.
2. End of Phase 2: Member 2 can connect to Member 3's database; Member 1 can run the complete frontend shell.
3. During Phase 3: integrate one vertical flow at a time: login → event list → event details → registration → cancellation; then admin event management → attendance → reports.
4. Never wait until the final day to connect the frontend and backend. Keep `develop` runnable after every integration merge.

---

## 9. Local setup and run instructions

### Prerequisites

- Git
- Python 3.11 or newer
- Node.js LTS and npm
- MySQL Server 8.0+ and a MySQL client/Workbench

### Database setup

1. Create a database named `eventease` in MySQL.
2. Run `backend/database/schema.sql`.
3. Run `backend/database/triggers.sql`.
4. Run `backend/database/seed.sql`.
5. Keep `reset.sql` destructive: it is for local development only and must clearly warn before dropping tables.

### Backend setup

```bash
cd backend
python -m venv .venv

# Linux/macOS
source .venv/bin/activate

# Windows PowerShell
# .venv\Scripts\Activate.ps1

pip install -r requirements.txt
cp ../.env.example ../.env
python run.py
```

Expected backend address: `http://localhost:5000`.

### Frontend setup

```bash
cd frontend
npm install
npm run dev
```

Expected frontend address: `http://localhost:5173`.

### Environment variable template

The root `.env.example` should contain placeholders, not real passwords:

```env
FLASK_ENV=development
SECRET_KEY=replace-this-for-local-development
JWT_SECRET_KEY=replace-this-for-local-development
DB_HOST=localhost
DB_PORT=3306
DB_USER=eventease_user
DB_PASSWORD=replace-with-local-password
DB_NAME=eventease
FRONTEND_ORIGIN=http://localhost:5173
```

The Flask config should load the root `.env` path consistently. Add `.env`, Python virtual environments, `node_modules`, and build output to `.gitignore`.

---

## 10. Definition of done — final testing checklist

### Database and trigger tests

- [ ] All tables are InnoDB and primary/foreign keys are present.
- [ ] Duplicate student email and duplicate category name are rejected.
- [ ] Invalid foreign-key references are rejected.
- [ ] A student can register for a published event with available seats.
- [ ] Registration is rejected when the event is full or not published.
- [ ] A student cannot register twice for the same event.
- [ ] Cancelling a confirmed registration decrements `registered_count`.
- [ ] Re-registering a cancelled registration increments the count only if a seat is available.
- [ ] Attendance cannot be recorded for a cancelled registration.
- [ ] Feedback cannot be submitted without a `present` attendance record.
- [ ] `registered_count` matches the number of confirmed registrations for every event.

### Application tests

- [ ] Student and admin can log in with separate roles.
- [ ] A student cannot access admin endpoints.
- [ ] An admin can create and edit an event.
- [ ] An admin cannot set `max_capacity` below the current registered count.
- [ ] Student event search and category filter work.
- [ ] Student registration, cancellation, history, and feedback work.
- [ ] Admin can view registrations and mark attendance.
- [ ] Dashboard and reports use real SQL query results.
- [ ] Empty states and common API errors display readable messages.

### Demo readiness

- [ ] Seed data includes enough records to make all dashboard reports meaningful.
- [ ] One event has spare seats; one event is nearly full or full.
- [ ] The team can show the ER diagram and explain the many-to-many relationship.
- [ ] The team can open and explain each trigger in MySQL.
- [ ] The team can demonstrate both a successful registration and a rejected full-capacity registration.
- [ ] The team can explain at least three report queries and the constraints used.
- [ ] The app runs from the README instructions on a clean local setup.

---

## 11. Suggested CCA demonstration flow

1. Log in as a student and browse/filter upcoming events.
2. Open an event and show available seats.
3. Register and show the new row in `registrations` and the updated `registered_count` in `events`.
4. Try registering when an event is full and show the database trigger rejecting it.
5. Cancel a registration and show the seat count decrease; re-register and show the count increase.
6. Log in as an admin, create/edit an event, view its registrants, and mark attendance.
7. Submit feedback for an attendee and show it in the database.
8. Open the analytics dashboard and explain the SQL aggregations/joins behind the results.

**Evaluation emphasis:** Do not present EventEase only as a website. Explicitly show how the relational schema, foreign keys, constraints, triggers, transactions, and SQL reports make the application work.
