<div align="center">

# Energy BD

**Battery-Sharing & Station-Swapping Operations Platform for Bangladesh**

[![CI/CD](https://img.shields.io/badge/GitHub_Actions-CI%2FCD-0F3D2E?style=flat-square&logo=githubactions&logoColor=white)](./.github/workflows/ci-cd.yml)
[![Django](https://img.shields.io/badge/Django-6.1-0F3D2E?style=flat-square&logo=django&logoColor=white)](https://www.djangoproject.com/)
[![DRF](https://img.shields.io/badge/DRF-3.18-0F3D2E?style=flat-square)](https://www.django-rest-framework.org/)
[![React](https://img.shields.io/badge/React-19-171717?style=flat-square&logo=react&logoColor=A3E635)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-171717?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-171717?style=flat-square&logo=vite&logoColor=A3E635)](https://vitejs.dev/)
[![Docker](https://img.shields.io/badge/Docker-Compose-0F3D2E?style=flat-square&logo=docker&logoColor=white)](./docker-compose.yml)

[Architecture](#-architecture) · [Features](#-core-features) · [Quick Start](#-quick-start) · [Authentication](#-authentication--portals) · [API Docs](#-api-documentation)

</div>

---

## Overview

**Energy BD** (`energy-bd-platform`) is a full-stack **Battery-as-a-Service (BaaS)** management platform built for electric three-wheelers (*Easybikes*), e-rickshaws, delivery scooters, and commercial cargo EVs in Bangladesh.

Energy BD owns and maintains 100% of the battery fleet. Customers do not purchase batteries—instead, they register for a membership card, subscribe to a monthly plan in BDT, and swap depleted packs for fully charged compatible packs at staffed Energy BD stations.

> **Scope Boundary:** This platform is strictly focused on business operations and customer management. It intentionally excludes IoT hardware, GPS tracking, RFID/NFC reader drivers, MQTT, and battery telemetry.

---

## Core Features

### Public Corporate Website
- **Landing Experience:** Asymmetric hero with a Membership Card & Station Swap Record preview, unified 3-step swapping flow, LiFePO4 battery specifications, interactive Leaflet + OpenStreetMap station network, BDT pricing plans, and FAQ.
- **Dedicated Pages:** Home (`/`), Interactive How It Works (`/how-it-works`), Stations (`/stations`), Pricing (`/pricing`), Battery Tech (`/technology`), About (`/about`), FAQ (`/faq`), Contact (`/contact`), and Email/Password Login & Register (`/login`, `/register`).

### Customer Portal (`/customer`)
- **Overview:** Active subscription & expiry date, Energy BD membership card status (`Pending admin verification` until approved, then active card number), currently held battery details, and recent swap receipts.
- **Plans & Renewal:** Subscribe or renew plans with `bKash`, `Nagad`, `Card`, or `Cash`.
- **Nearby Stations:** Interactive OpenStreetMap view with station battery availability.
- **History & Billing:** Full swap transaction history, payment ledger, viewable invoices, notifications, swapping guide, and account settings.

### Admin & Station Operator Console (`/admin`)
- **Dedicated Admin Login (`/admin/login`):** Restricted to Admin and Station Operator accounts using email + password authentication.
- **Operations Dashboard:** KPIs (revenue, customers, stations, swaps, fleet counts), monthly revenue & swap bar chart (`Recharts`), and battery fleet status breakdown.
- **Customer Verification (`/admin/verification`):** Review newly registered customers (`Pending`, `Verified`, `Rejected`), inspect NID & vehicle details, and verify accounts to automatically issue & activate their Energy BD membership card. Unverified customers are blocked from battery swaps.
- **Swap Transaction Engine:** Transaction-safe (`select_for_update`) swap recording that enforces customer verification, active membership card, active subscription, swap limits, station assignment, battery availability, and battery-model compatibility.
- **Fleet & Station Management:** Full CRUD for stations, staff-only station inventory views, battery registration, assignment history, and maintenance records.
- **Customers, Cards & Billing:** Customer account activation/suspension, membership card generation/blocking/audit history, subscription plan management, payment recording, auto-generated invoices, and staff role administration.
- **Admin Settings (`/admin/settings`):** Profile editing, validated image upload/removal (JPG/PNG/WebP, max 2 MB), and verified password change (present password, new password, retype password with show/hide toggles).

### Django Administration Portal (`/admin/` on Backend)
- Built-in Django database & superuser administration at `http://127.0.0.1:8000/admin/` with all 15 models registered (`User`, `CustomerProfile`, `MembershipCard`, `Notification`, `AuditLog`, `Station`, `BatteryModel`, `Battery`, `BatteryAssignment`, `MaintenanceRecord`, `SubscriptionPlan`, `Subscription`, `SwapTransaction`, `Payment`, `Invoice`).
- Supports both **email** and **username** login via `EmailOrUsernameBackend`.

---

## Role-Based Access Control (RBAC) & Security

| Role | Access Scope |
| :--- | :--- |
| **Super Admin (Single Admin)** | Full system access (enforced single `SUPER_ADMIN` account; only role allowed to manage staff accounts) |
| **Operations Admin** | Manage stations, batteries, customer verification, cards, subscriptions, payments, and swaps |
| **Station Operator** | Manage assigned station inventory and record battery swaps at their station |
| **Customer** | Personal dashboard, membership card, subscriptions, stations, swaps, and invoices |

### Security Hardening
- **Privilege Escalation Prevention:** `UserViewSet` write endpoints (`create`, `update`, `partial_update`, `destroy`) are restricted to `SUPER_ADMIN`, preventing `OPERATIONS_ADMIN` from elevating roles.
- **Rate Limiting (Throttling):** Auth endpoints (`/api/auth/login/`, `/api/auth/register/`) are throttled at `15/minute`, with `60/minute` (anon) and `240/minute` (authenticated) global limits.
- **Validated Media Uploads:** Profile images are restricted to `.jpg`, `.jpeg`, `.png`, `.webp` (`<= 2 MB`) with MIME-type verification.
- **Immutable Audit Trail:** `SwapTransactionViewSet` restricts HTTP methods to `GET`/`POST`, and `StationViewSet.inventory` requires staff authentication.
- **HTTP & Cookie Security:** `SECURE_CONTENT_TYPE_NOSNIFF`, `X_FRAME_OPTIONS = 'DENY'`, `HttpOnly` session/CSRF cookies, Django password validators, and HTTPS/HSTS enforcement when `DEBUG=False`.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS v4, React Router, TanStack Query, Axios, Recharts, Leaflet / OpenStreetMap, Lucide Icons, `IBM Plex Sans` & `IBM Plex Mono` |
| **Backend** | Python 3.12, Django 6.1, Django REST Framework, SimpleJWT, `django-filter`, `drf-spectacular` (OpenAPI 3) |
| **Data & Cache** | SQLite (local dev) / PostgreSQL 16 (production & Docker), Redis 7 caching |
| **CI/CD & Infra** | GitHub Actions ([ci-cd.yml](./.github/workflows/ci-cd.yml)), Docker & Docker Compose |

---

## Architecture

```text
energy-bd-platform/
├── .github/workflows/ci-cd.yml # Automated backend tests, frontend build, Docker verification
├── .planning/                  # GSD Core context, roadmap, and state
├── backend/
│   ├── config/                 # Django settings, JWT, CORS, media & OpenAPI URLs
│   ├── apps/
│   │   ├── accounts/           # User (+avatar), EmailOrUsernameBackend, CustomerProfile, MembershipCard, AuditLog
│   │   ├── stations/           # Station & station-wise inventory/transactions
│   │   ├── batteries/          # BatteryModel, Battery, BatteryAssignment, MaintenanceRecord
│   │   ├── subscriptions/      # SubscriptionPlan, Subscription
│   │   └── operations/         # SwapTransaction, Payment, Invoice, Dashboard analytics
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/         # Reusable UI primitives & Leaflet StationMap
│   │   ├── context/            # JWT AuthContext (email + password)
│   │   ├── layouts/            # PublicLayout & DashboardLayout
│   │   ├── lib/                # Axios instance with token refresh
│   │   └── pages/              # Public, Customer, and Admin views
│   └── Dockerfile
├── graphify-out/               # Codebase knowledge graph (graph.json, GRAPH_REPORT.md)
├── docker-compose.yml
└── README.md
```

---

## Quick Start

### Option 1: Local Development

**1. Start the Backend (Django)**
```powershell
cd backend
.\venv\Scripts\activate
python manage.py migrate
python manage.py init_admin      # Creates single Admin (admin@energybd.com)
python manage.py init_catalog    # Seeds 3 battery models & 3 subscription plans
python manage.py runserver 127.0.0.1:8000
```
*(Optional: run `python manage.py seed_demo_data` if you want sample demo customers, stations, and swap transactions.)*

**2. Start the Frontend (Vite + React)**
```powershell
cd frontend
npm install
npm run dev
```

- **Frontend:** http://localhost:5173
- **Backend API:** http://127.0.0.1:8000/api/

### Option 2: Docker Compose (PostgreSQL + Redis)
```bash
docker compose up --build
```

---

## Authentication & Portals

All portals authenticate via **Email + Password**:

| Portal | URL |
| :--- | :--- |
| **Customer Login / Register** | http://localhost:5173/login · http://localhost:5173/register |
| **Admin & Operator Login** | http://localhost:5173/admin/login |
| **Django Administration Portal** | http://127.0.0.1:8000/admin/ |

Default initialized Admin email: **`admin@energybd.com`** (change password anytime in `/admin/settings`).

---

## API Documentation

Interactive OpenAPI 3 documentation is served directly by the backend:
- **Swagger UI:** http://127.0.0.1:8000/api/docs/
- **ReDoc:** http://127.0.0.1:8000/api/redoc/
- **OpenAPI Schema:** http://127.0.0.1:8000/api/schema/

---

## Testing & Verification

```powershell
# Backend tests (pytest + pytest-django)
cd backend
.\venv\Scripts\pytest -v

# Frontend type-check & production build
cd frontend
npx tsc --noEmit
npm run build
```
