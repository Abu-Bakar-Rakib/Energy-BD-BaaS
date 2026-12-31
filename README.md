# Energy BD

**Battery-as-a-Service (BaaS) platform for Easybikes and electric fleets in Bangladesh.**

Energy BD owns and maintains all battery packs. Drivers register once, get verified by a station admin to receive an active membership card, subscribe to a monthly plan in BDT, and swap depleted batteries for charged ones in under 2 minutes.

> **Project Scope:** Strictly business operations (customers, cards, subscriptions, stations, battery fleet, payments, and swaps). No IoT, GPS tracking, RFID/NFC hardware drivers, or telemetry are included.

---

## How Swap Works

```mermaid
flowchart LR
    A[1. Register Driver Account] --> B[2. Admin Verifies & Issues Card]
    B --> C[3. Subscribe to Monthly BDT Plan]
    C --> D[4. Visit Nearest Station]
    D --> E[5. Return Empty Pack -> Receive Charged Pack]
```

1. **Register:** A driver signs up with name, phone number, NID, and vehicle type (`/register`). Their membership card stays pending until verified.
2. **Verify & Issue Card:** Operations Admin reviews the driver in `/admin/verification`, approves them, and issues an active Energy BD membership card (`EBD-CARD-...`).
3. **Subscribe:** Driver pays via bKash, Nagad, card, or cash to activate a monthly plan in BDT.
4. **Swap Battery:** At a station, the operator looks up the driver by card number. The backend verifies:
   - Customer account is active and verified
   - Active non-expired subscription with available swap quota
   - Battery is available at that station and matches the plan's voltage/model

---

## Architecture

```mermaid
flowchart TB
    FE[React 19 + TypeScript + Vite + Tailwind CSS] -->|JWT REST API /api/| DRF[Django 6.1 + DRF Views]
    DRF --> SVC[Domain Services: accounts, stations, batteries, subscriptions, operations]
    SVC --> DB[(SQLite Dev / PostgreSQL 16 Prod)]
    DRF --> CACHE[(Redis 7 / Throttling & Cache)]
```

### Project Layout

```text
energy-bd-platform/
├── backend/
│   ├── config/                # Settings (DEBUG=False default, env secrets), root URLs
│   └── apps/
│       ├── accounts/          # Users, Customers, Membership Cards, Verification, Audit Logs
│       ├── stations/          # Swapping Stations & Station Inventory
│       ├── batteries/         # Battery Models, Packs, Assignments, Maintenance
│       ├── subscriptions/     # BDT Plans & Subscriptions
│       └── operations/        # Swap Transactions, Payments, Invoices, Dashboards
└── frontend/
    └── src/
        ├── components/        # Reusable UI primitives, Toast, StationMap
        ├── context/           # AuthContext (JWT login & refresh)
        ├── layouts/           # PublicLayout & DashboardLayout
        ├── lib/api.ts         # Centralized Axios client & error extractors
        └── pages/             # Public, Customer Portal, and Admin Console pages
```

---

## Quick Start

### 1. Backend Setup (Django + DRF)

```powershell
cd backend
.\venv\Scripts\activate
copy .env.example .env
# Set SECRET_KEY, ADMIN_EMAIL, and ADMIN_PASSWORD inside .env
python manage.py migrate
python manage.py init_admin
python manage.py init_catalog
python manage.py runserver 127.0.0.1:8000
```

*(Optional demo dataset: set `DEMO_PASSWORD` in `.env` or run `python manage.py seed_demo_data` which prints a generated one-time password once.)*

### 2. Frontend Setup (React + Vite)

```powershell
cd frontend
npm install
npm run dev
```

- **Website:** http://localhost:5173
- **Customer Portal:** http://localhost:5173/customer
- **Admin Console:** http://localhost:5173/admin/login
- **Django Admin:** http://127.0.0.1:8000/admin/
- **API Docs (Swagger):** http://127.0.0.1:8000/api/docs/

---

## Accounts & Roles (from Environment Variables)

Credentials are never hardcoded in source files. Configure them in `backend/.env` before seeding:

| Role | Email Env / Demo Identifier | Password Source | Access |
| :--- | :--- | :--- | :--- |
| **Super Admin** | `ADMIN_EMAIL` (e.g. `admin@energybd.com`) | `ADMIN_PASSWORD` env var | Full platform & staff access |
| **Operations Admin** | `ops@energybd.com` (via `seed_demo_data`) | `DEMO_PASSWORD` or generated | Stations, batteries, verification, swaps |
| **Station Operator** | `op.dhk1@energybd.com` (via `seed_demo_data`) | `DEMO_PASSWORD` or generated | Assigned station swaps & inventory |
| **Customer (Driver)** | `rahim@example.com` (via `seed_demo_data`) | `DEMO_PASSWORD` or generated | Driver overview, stations, plans, history |

---

## Screenshots

> Add screenshots of the running application before publishing:

- `docs/screenshots/public-home.png` — Public website hero & driver actions (`Station khujun` / `Plan dekhun`)
- `docs/screenshots/customer-overview.png` — Mobile-first driver portal (360px ready)
- `docs/screenshots/admin-swaps.png` — Admin console swap form with membership card lookup
- `docs/screenshots/admin-verification.png` — Customer NID verification & card issuance queue

---

## Running Tests & Checks

```powershell
# Backend system check and pytest suite
cd backend
.\venv\Scripts\python.exe manage.py check
.\venv\Scripts\pytest.exe -v

# Frontend smoke tests, typecheck, and production build
cd frontend
npm test
npx tsc --noEmit
npm run build
```
