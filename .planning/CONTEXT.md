# Architectural Context & Invariants

## Business Model
- Energy BD owns 100% of batteries. Customers never buy batteries; they register for a membership card and subscribe to a service plan.
- Swap lifecycle: Customer returns depleted battery -> Station Operator verifies active subscription, swap limit, and battery model compatibility -> Customer receives charged battery -> Returned battery enters station stock (`AT_STATION`) with `cycle_count += 1`.

## Strict Scope Boundary (Non-Goals)
- **No IoT functionality:** No GPS tracking, live battery location telemetry, RFID/NFC reader drivers, MQTT, automated charging monitoring, or electronic compartment locks.

## Technical Invariants
1. **Transaction Safety:** `SwapTransactionViewSet.create` uses `@transaction.atomic` and `select_for_update()` on `Subscription` and `Battery` rows.
2. **RBAC:** `STATION_OPERATOR` is scoped to their `assigned_station` when recording swaps. `CUSTOMER` cannot access `/api/dashboard/admin/`.
3. **Database Switching:** Local dev uses SQLite (`DB_ENGINE=sqlite3`); production/Docker uses PostgreSQL (`DB_ENGINE=postgresql`).
4. **UI System:** Graphitic neutral surfaces (`#FAFAFA` / `#0F0F10`), Forest Green (`#0F3D2E`) primary anchor, Electric Lime (`#A3E635`) accent, `IBM Plex Sans` + `IBM Plex Mono` (`tabular-nums`), Lucide `16px/18px` `strokeWidth={1.5}` icons.
