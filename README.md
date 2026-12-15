# EventEase

EventEase is a DBMS CCA project: a role-based student event management app built to demonstrate a normalized MySQL database, constraints, transactions, and triggers through a working React + Flask application.

- **Student portal:** browse/search/filter events, see available seats, register, cancel, view history, and submit feedback after attendance.
- **Admin portal:** manage events/categories/venues, view registrations, mark attendance, and inspect dashboards and reports.
- **Database layer:** eight InnoDB tables, primary/foreign/unique/check constraints, planned indexes, and four required trigger behaviours.

The frontend consumes the real Flask API only; core data is not mocked.

## Technology stack

| Layer | Technology |
|---|---|
| Frontend | React + Vite, Tailwind CSS, React Router, Axios, Recharts |
| Backend | Python + Flask, Flask-JWT-Extended, mysql-connector-python |
| Database | MySQL 8.0+ |
| Config | python-dotenv and root `.env` |
| Tests | pytest, `backend/tests/test_triggers.sql`, ESLint, Vite build |

## Project layout

```text
backend/
  database/       schema.sql, triggers.sql, seed.sql, reset.sql
  app/            Flask app factory, config, DB helper, blueprints, services, utils
  tests/          pytest suites and the 16-case SQL trigger suite
  run.py
frontend/
  src/api/        the single shared Axios client
  src/pages/      student, admin, and auth pages
  src/routes/     role-protected routes
docs/
  api_contract.md
  database_design.md
  dbms_demo_queries.sql
  demo_checklist.md
  er_diagram.png
plan.md
```

## Prerequisites

- Python 3.11+
- Node.js LTS and npm
- MySQL Server 8.0+ with a MySQL client, **or** Docker with the MySQL 8.0 image

## 1. Set up the database

### Option A — local MySQL

From the project root:

```bash
mysql -u root -p < backend/database/schema.sql
mysql -u root -p eventease < backend/database/triggers.sql
mysql -u root -p eventease < backend/database/seed.sql
```

Create the app user used by the backend:

```bash
mysql -u root -p -e "CREATE USER IF NOT EXISTS 'eventease_user'@'localhost' IDENTIFIED BY 'eventease_pass'; GRANT ALL PRIVILEGES ON eventease.* TO 'eventease_user'@'localhost'; FLUSH PRIVILEGES;"
```

### Option B — Docker MySQL

From the project root:

```bash
docker run --name eventease-mysql \
  -e MYSQL_ROOT_PASSWORD=rootpass \
  -e MYSQL_DATABASE=eventease \
  -e MYSQL_USER=eventease_user \
  -e MYSQL_PASSWORD=eventease_pass \
  -p 3307:3306 \
  -d mysql:8.0

docker exec -i eventease-mysql mysql -uroot -prootpass eventease < backend/database/schema.sql
docker exec -i eventease-mysql mysql -uroot -prootpass eventease < backend/database/triggers.sql
docker exec -i eventease-mysql mysql -uroot -prootpass eventease < backend/database/seed.sql
```

Wait for MySQL to accept connections before loading the scripts. `backend/database/reset.sql` is destructive and is only for local resets.

## 2. Configure the environment

```bash
cp .env.example .env
```

For local MySQL on the default port, use `DB_HOST=localhost`, `DB_PORT=3306`, `DB_USER=eventease_user`, and `DB_PASSWORD=eventease_pass`.

For the Docker setup above, use:

```env
FLASK_ENV=development
SECRET_KEY=dev-eventease-secret-key-change-me
JWT_SECRET_KEY=dev-eventease-jwt-secret-key-change-me-32chars
DB_HOST=127.0.0.1
DB_PORT=3307
DB_USER=eventease_user
DB_PASSWORD=eventease_pass
DB_NAME=eventease
FRONTEND_ORIGIN=http://localhost:5173
```

Use a JWT secret of at least 32 characters. Keep `.env` local; `.env.example` is the committed placeholder file. `FRONTEND_ORIGIN` must match the frontend URL for CORS.

## 3. Run the backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\Activate.ps1
pip install -r requirements.txt
python run.py
```

Backend: `http://localhost:5000`  
Health check: `http://localhost:5000/api/health`

## 4. Run the frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend: `http://localhost:5173`

## Demo accounts

| Role | Email | Password |
|---|---|---|
| Student | `aarav@eventease.edu` | `Student123!` |
| Admin | `admin@eventease.edu` | `Admin123!` |

Useful demo records after seeding:

- Event 7 (`Sustainability Fair`): published with spare seats.
- Event 8 (`Career Resume Clinic`): full at 5/5 for the rejected-registration demo.
- Event 9 (`Campus Open Mic`): published with no registrations for a fresh registration demo.
- Event 10 (`Sunrise Yoga`): published with one existing registration.
- Event 12 (`Draft Alumni Panel`): draft, so registration is rejected.

## Tests and verification

Backend tests:

```bash
cd backend
python -m pytest -q tests/test_auth.py tests/test_student_flows.py tests/test_admin_flows.py
```

Trigger suite, local MySQL:

```bash
mysql -uroot -p --table eventease < tests/test_triggers.sql
```

Trigger suite, Docker MySQL:

```bash
docker exec -i eventease-mysql mysql -uroot -prootpass --table eventease < backend/tests/test_triggers.sql
```

Frontend checks:

```bash
cd frontend
npm run lint
npm run build
```

Expected final results: `14 passed` backend tests, `16/16` trigger tests, no ESLint errors, and a successful Vite build. See `docs/demo_checklist.md` for the full QA evidence and demonstration script.

## API and DBMS documentation

- `docs/api_contract.md` — endpoints, request bodies, response envelope, validation, and error codes.
- `docs/database_design.md` — schema and viva notes.
- `docs/er_diagram.png` — entity-relationship diagram.
- `docs/dbms_demo_queries.sql` — report queries using joins, aggregation, grouping, and subqueries.
- `docs/demo_checklist.md` — Section 10/11 checklist and guided CCA walkthrough.

Do not change `backend/database/schema.sql` or `backend/database/triggers.sql` without team agreement; the API and UI depend on the frozen schema and trigger behaviour.
