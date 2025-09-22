# TurboVets — Secure Task Management (Nx Monorepo)

This is a minimal, timeboxed implementation of a secure task management system using an Nx monorepo with a NestJS API (Prisma + PostgreSQL) and an Angular web app. Focus: security, scalability, modularity, clear RBAC.

## Setup

Prereqs:
- Node 20+
- Docker Desktop (or local PostgreSQL 16)

Environment (`.env` at repo root):
```
DATABASE_URL="postgresql://turbovets:turbovets@localhost:5432/turbovets?schema=public"
JWT_SECRET="dev-secret-change"
JWT_REFRESH_SECRET="dev-refresh-change"
```

Database:
```
docker compose up -d
npx prisma migrate dev --name init
npm run seed
```

Run API:
```
npx nx serve api
```
Swagger: http://localhost:3000/api/docs

Run Web:
```
npx nx serve web
```
App: http://localhost:4200

Demo credentials:
- email: owner@demo.dev
- password: Password123!

## Monorepo Layout

- `api/` (NestJS)
  - `src/prisma` Prisma service
  - `src/auth` JWT auth, refresh, roles decorator/guard
  - `src/tasks` Tasks CRUD with org scoping
  - `main.ts` global prefix, validation, helmet, CORS, Swagger
- `web/` (Angular)
  - Minimal login page and tasks page
  - HTTP interceptor adds `Authorization: Bearer <token>`
- `prisma/` Prisma schema, migrations, `seed.cjs`

## Data Model (Prisma)

- Organization(id, name, createdAt, updatedAt)
- User(id, email, passwordHash, name, createdAt, updatedAt)
- Membership(id, userId, orgId, role) — roles: OWNER, ADMIN, MANAGER, MEMBER, GUEST
- Project(id, orgId, name, createdAt, updatedAt)
- Task(id, orgId, projectId, title, description?, status, priority, assigneeId?, dueDate?, createdBy, updatedBy?, createdAt, updatedAt)
- AuditLog(id, orgId, actorId, action, entity, entityId, diff?, at)

All business entities carry `orgId`; task queries are hard-scoped by `orgId` (from JWT payload).

## Access Control (RBAC)

- Token payload: `{ sub: userId, orgId, role }`
- Guards: `JwtAuthGuard` + `RolesGuard` on controllers
- Service-level checks:
  - Update/Delete Task: Admin/Manager/Owner can modify any; Members can modify tasks they created or are assigned
- All DB queries include `orgId` filter

## API Samples

Auth
- POST `/api/auth/login`
```
{ "email": "owner@demo.dev", "password": "Password123!" }
```
- POST `/api/auth/refresh`
```
{ "refreshToken": "<jwt>" }
```

Tasks
- GET `/api/tasks?projectId=proj_demo&status=TODO&limit=20&page=1`
- POST `/api/tasks`
```
{ "projectId": "proj_demo", "title": "Onboard Dr. Smith", "priority": "HIGH" }
```
- PATCH `/api/tasks/:id`
```
{ "status": "IN_PROGRESS" }
```
- DELETE `/api/tasks/:id`

Audit
- GET `/api/audit-log` (Owner/Admin)

### ERD (Mermaid)
```
erDiagram
  Organization ||--o{ Project : has
  Organization ||--o{ Membership : has
  User ||--o{ Membership : has
  Project ||--o{ Task : has
  Organization ||--o{ Task : owns
  Organization ||--o{ AuditLog : owns
```

## Frontend

- Login form -> stores access token in `localStorage`
- HTTP interceptor injects bearer token
- Tasks page: Kanban with drag & drop; create/edit/delete; search/priority filter; sort by created/priority
- AuthGuard redirects unauthenticated users to `/login`

## Security Notes

- JWT access (15m) + refresh (7d)
- bcrypt hashed passwords
- `ValidationPipe` (whitelist/transform)
- Helmet; CORS restricted to `http://localhost:4200`
- Org-level query scoping

## Future Enhancements

- Refresh token persistence/rotation & revocation list
- Fine-grained permissions (policy-based)
- Optimistic concurrency (versioning)
- Comments/attachments + malware scanning
- Websocket live updates; richer audit queries; metrics/tracing
- NgRx store/effects for full state management
