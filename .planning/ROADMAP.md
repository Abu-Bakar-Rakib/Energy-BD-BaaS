# Roadmap

## Milestone 1: Core Platform (Completed)
- Backend models, JWT auth, RBAC, and REST APIs
- Public corporate website, Customer Portal, Admin/Operator Console
- Demo data seeder, unit/integration tests, Docker Compose, and `unslop` UI pass

## Milestone 2: Quality & Hardening (Next)
- Authenticate CodeRabbit CLI and run `/code-review` across full repo
- Expand pytest coverage (membership card lifecycle, payment/invoice generation, station CRUD)
- Add frontend Vitest / Playwright smoke tests for login, swap creation, and subscription renewal
- Production deployment checklist (PostgreSQL, Redis, `DEBUG=False`, `ALLOWED_HOSTS`, Gunicorn/Nginx)
