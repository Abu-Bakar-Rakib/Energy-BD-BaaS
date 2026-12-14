<div align="center">

# Energy BD

**Battery-Sharing & Station-Swapping Operations Platform for Bangladesh**

[![Django](https://img.shields.io/badge/Django-6.1-0F3D2E?style=flat-square&logo=django&logoColor=white)](https://www.djangoproject.com/)
[![DRF](https://img.shields.io/badge/DRF-3.18-0F3D2E?style=flat-square)](https://www.django-rest-framework.org/)
[![React](https://img.shields.io/badge/React-19-171717?style=flat-square&logo=react&logoColor=A3E635)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-171717?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-171717?style=flat-square&logo=vite&logoColor=A3E635)](https://vitejs.dev/)
[![Docker](https://img.shields.io/badge/Docker-Compose-0F3D2E?style=flat-square&logo=docker&logoColor=white)](./docker-compose.yml)

[Architecture](#-architecture) · [Features](#-core-features) · [Quick Start](#-quick-start) · [Demo Accounts](#-demo-accounts) · [API Docs](#-api-documentation)

</div>

---

## Overview

**Energy BD** is a full-stack **Battery-as-a-Service (BaaS)** management platform built for electric three-wheelers (*Easybikes*), e-rickshaws, delivery scooters, and commercial cargo EVs in Bangladesh.

Energy BD owns and maintains 100% of the battery fleet. Customers do not purchase batteries—instead, they register for a membership card, subscribe to a monthly plan in BDT, and swap depleted packs for fully charged compatible packs at staffed Energy BD stations.

> **Scope Boundary:** This platform is strictly focused on business operations and customer management. It intentionally excludes IoT hardware, GPS tracking, RFID/NFC reader drivers, MQTT, and battery telemetry.

---

## Core Features

### Public Corporate Website
- **Landing Experience:** Asymmetric hero with a live Membership Card & Station Swap Ledger preview, 3-step swapping workflow, LiFePO4 battery specifications, interactive Leaflet + OpenStreetMap station network, BDT pricing plans, and FAQ.
- **Dedicated Pages:** About Us, How It Works, Battery Technology, Our Stations (searchable & filterable by city), Pricing & Subscription, FAQ, Contact Us, and Login / Register.

### Customer Portal (`/customer`)
- **Overview:** Active subscription & expiry date, Energy BD membership card status, currently held battery details, and recent swap receipts.
- **Plans & Renewal:** Subscribe or renew plans with `bKash`, `Nagad`, `Card`, or `Cash`.
- **Nearby Stations:** Interactive OpenStreetMap view with real-time station battery availability.
- **History & Billing:** Full swap transaction history, payment ledger, printable/viewable invoices, notifications, swapping guide, and account settings.

### Admin & Station Operator Console (`/admin`)
- **Operations Dashboard:** KPIs (revenue, customers, stations, swaps, fleet counts), monthly revenue & swap bar chart (`Recharts`), and battery fleet status breakdown.
- **Swap Transaction Engine:** Transaction-safe (`select_for_update`) swap recording that enforces active subscriptions, swap limits, station assignment, battery availability, and battery-model compatibility.
- **Fleet & Station Management:** Full CRUD for stations, station-wise inventory views, battery registration, assignment history, and maintenance records.
- **Customers, Cards & Billing:** Customer account activation/suspension, membership card generation/blocking/audit history, subscription plan management, payment recording, auto-generated invoices, and staff role administration.

---

## Role-Based Access Control (RBAC)

| Role | Access Scope |
| :--- | :--- |
| **Super Admin** | Full system access including staff & role creation |
| **Operations Admin** | Manage stations, batteries, customers, cards, subscriptions, payments, and swaps |
| **Station Operator** | Manage assigned station inventory and record battery swaps at their station |
| **Customer** | Personal dashboard, membership card, subscriptions, stations, swaps, and invoices |

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS v4, React Router, TanStack Query, Axios, Recharts, Leaflet / OpenStreetMap, Lucide Icons |
| **Backend** | Python 3.12, Django 6.1, Django REST Framework, SimpleJWT, `django-filter`, `drf-spectacular` (OpenAPI 3) |
| **Data & Cache** | SQLite (local dev) / PostgreSQL 16 (production & Docker), Redis 7 caching |
| **Infrastructure** | Docker & Docker Compose |

---

## Architecture

```text
energy-bd-platform/
├── backend/
│   ├── config/                 # Django settings, JWT, CORS, OpenAPI URLs
│   ├── apps/
│   │   ├── accounts/           # User, CustomerProfile, MembershipCard, Notification, AuditLog
│   │   ├── stations/           # Station & station-wise inventory/transactions
│   │   ├── batteries/          # BatteryModel, Battery, BatteryAssignment, MaintenanceRecord
│   │   ├── subscriptions/      # SubscriptionPlan, Subscription
│   │   └── operations/         # SwapTransaction, Payment, Invoice, Dashboard analytics & seeder
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/         # Reusable UI primitives & Leaflet StationMap
│   │   ├── context/            # JWT AuthContext
│   │   ├── layouts/            # PublicLayout & DashboardLayout
│   │   ├── lib/                # Axios instance with token refresh
│   │   └── pages/              # Public, Customer, and Admin views
│   └── Dockerfile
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
python manage.py seed_demo_data
python manage.py runserver 127.0.0.1:8000
```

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

## Demo Accounts

All demo accounts use the password **`Password123!`** (seeded via `seed_demo_data`):

| Role | Username | Notes |
| :--- | :--- | :--- |
| **Super Admin** | `superadmin` | Full administrative access |
| **Operations Admin** | `opsadmin` | Fleet, station, customer, and billing management |
| **Station Operator** | `operator1` | Assigned to `Energy BD Motijheel Hub` (`EBD-DHK-01`) |
| **Customer** | `customer1` | Active `Easybike Pro` plan & card `EBD-CARD-100001` |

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
