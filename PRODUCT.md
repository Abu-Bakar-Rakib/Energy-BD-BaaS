# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary users:** Easybike and electric three-wheeler drivers in Dhaka (expansion markets: Chattogram, Sylhet, e-rickshaws, delivery scooters, and commercial cargo EVs) looking for fast battery replacement on the road without buying or maintaining battery packs.
- **Secondary users (internal operations):** Station Operators (record swaps and view station battery stock), Operations Admins (verify drivers, manage stations, batteries, cards, subscriptions, and payments), and a single Super Admin (full platform and staff administration).

## Product Purpose

Energy BD operates a Battery-as-a-Service (BaaS) battery-sharing and battery-swapping platform across Bangladesh. Energy BD retains 100% ownership and maintenance responsibility for all battery packs; drivers register for a membership card, pay a predictable monthly plan in BDT, and swap depleted packs for fully charged compatible batteries in under 2 minutes at staffed hubs. Success means minimizing driver charging downtime, protecting fleet reliability through verified swaps and preventive maintenance, and running transparent subscription billing in BDT.

## Positioning

Unlike traditional overnight garage charging—where drivers own expensive lead-acid packs, wait 6–8 hours daily, and bear full replacement risk—Energy BD eliminates battery ownership costs entirely through company-owned LiFePO4 battery packs, trained station operators, and predictable monthly BDT plans.

## Operating Context

- Drivers register online or at a station (`/register`) and remain in `PENDING` verification until reviewed by an Operations Admin or Super Admin; only `VERIFIED` customers receive an active membership card (`EBD-CARD-...`) and can perform battery swaps.
- Drivers subscribe and renew monthly plans in BDT using bKash, Nagad, card, bank transfer, or cash at a station.
- At a swapping hub, staff look up drivers by membership card number or account, return the depleted battery to station inventory, and issue a compatible charged pack (`@transaction.atomic` with model compatibility and swap quota validation).
- Drivers frequently check expiry status, nearest station battery availability, and swap history outdoors on budget Android smartphones (`360px`+ width).
- Administrators also have access to a single Super Admin Django Admin portal (`/admin/`) and OpenAPI documentation (`/api/docs/`).

## Capabilities and Constraints

- **Implemented capabilities:** JWT email/password authentication, role-based access control (`SUPER_ADMIN`, `OPERATIONS_ADMIN`, `STATION_OPERATOR`, `CUSTOMER`), driver verification queue and card issuance, station inventory management, battery lifecycle and maintenance tracking, BDT subscription plans, transaction-safe swap recording, payments/invoices, notifications, and audit logging.
- **Strict scope exclusion:** Strictly business operations only. Never include IoT integrations, GPS live battery tracking, RFID/NFC reader hardware communication, MQTT, battery sensors/telemetry, automated charging hardware monitoring, firmware control, or electronic locks.
- **Undecided / future phase:** Phone number + OTP customer login is planned for a future release and is not implemented yet; customer and admin login currently require email and password (never fabricate OTP flows).
- **Launch stage:** Launching soon in Dhaka. Never display fabricated zero counters, fake live charge percentages, or invented swap turnaround stats.

## Brand Commitments

- **Brand name:** Energy BD
- **Brand identity anchors:** Forest Green, Electric Lime, Charcoal, Off-White, and a real battery icon silhouette (`EnergyLogo`).
- **Voice and language:** Bilingual Bangla and English driver-facing terminology (`২ মিনিটে ব্যাটারি বদল, সারাদিন আয়`, `"Battery Swap / ব্যাটারি বদল"`, `"স্টেশন খুঁজুন / Find a station"`, `"প্ল্যান দেখুন / See plans"`, `"Monthly Plan / মাসিক প্ল্যান"`, `"bKash / Nagad পেমেন্ট"`).
- **Official contact:** Dhaka, Bangladesh · `01400334960` · `support@energybd.com` · `billing@energybd.com`.

## Evidence on Hand

- Real Django catalog definitions ([init_catalog.py](backend/apps/operations/management/commands/init_catalog.py)): standardized `48V`, `60V`, and `72V` LiFePO4 battery models and monthly BDT subscription plans (`PLANS=3` seeded in local SQLite).
- Local station database (`STATIONS=0` by default prior to station onboarding or `seed_demo_data`); no fabricated testimonials, press quotes, customer logos, or unverified metrics exist on hand—keep absent claims out of UI copy.
- Existing web application under `backend/` (Django 6.1 + DRF) and `frontend/` (React 19 + TypeScript + Vite).

## Product Principles

1. **Zero battery ownership for drivers:** Present membership cards, BDT plans, and swap access rather than battery sales or financing.
2. **Honest operational state:** Surface empty queues, launching-soon notices, and pending verification transparently instead of zeroed KPIs or simulated hardware stats.
3. **Safety-enforced swapping:** Keep swap eligibility tied to admin verification, active membership card status, active plan dates/limits, and battery-model compatibility.
4. **Driver-first bilingual clarity:** Use plain Bangla and English terminology familiar to Dhaka Easybike drivers for all core actions and error messages.

## Accessibility & Inclusion

- Readable in bright outdoor daylight (`>= 4.5:1` contrast for all body, secondary, caption, and footer text).
- Touch-friendly controls (`>= 44px` tap targets) and zero horizontal overflow on budget Android phones starting at `360px` viewport width.
