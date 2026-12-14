# Project State

- **Project:** Energy BD — Battery Sharing & Swapping Platform
- **Current Phase:** Phase 5 (Ship) — Baseline MVP complete, unslopped, and verified
- **Active Mode:** Zoo Code (`/zoo-code`)

## Completed Criteria
- [x] Django 6.1 + DRF + SimpleJWT + OpenAPI backend implemented (`accounts`, `stations`, `batteries`, `subscriptions`, `operations`)
- [x] Role-based access control (`SUPER_ADMIN`, `OPERATIONS_ADMIN`, `STATION_OPERATOR`, `CUSTOMER`)
- [x] Transaction-safe swap execution (`select_for_update`) with battery availability & model compatibility checks
- [x] Demo data seeded (`seed_demo_data`: 6 stations, 3 battery models, 24 batteries, 3 plans, 4 customers, swaps, payments, invoices)
- [x] React 19 + TypeScript + Vite + Tailwind v4 frontend with Public Website, Customer Portal, and Admin/Operator Console
- [x] Full UI redesigned with `unslop` direction (IBM Plex Sans/Mono, `#FAFAFA` / `#0F0F10` neutral ramp, `#0F3D2E` Forest Green anchor, `#A3E635` accent)
- [x] Backend tests verified (`pytest -v`: 4 passed)
- [x] Frontend build verified (`npx tsc --noEmit` & `npm run build`: exit 0)
- [x] Knowledge graph generated (`graphify-out/graph.json`, `graphify-out/GRAPH_REPORT.md`)

## Pending / Optional
- [ ] CodeRabbit CLI review (`coderabbit.exe auth login` required from user terminal first)
- [ ] Production PostgreSQL & Redis deployment verification via `docker-compose.yml`
