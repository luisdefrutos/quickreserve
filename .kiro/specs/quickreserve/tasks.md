# QuickReserve — Implementation Tasks

> Phase: Tasks
> Derived from: requirements.md (EARS) + design.md
> Status: ✅ All tasks completed

---

## How to use this file

Each task maps to:
- A **requirement ID** from `requirements.md`
- A **file or module** in the codebase already implemented
- A **status** marker

When working with Kiro or GitHub Copilot, reference requirement IDs (e.g., `REQ-01`) so the AI agent understands which spec drives each change.

---

## Phase 0 — Environment setup

| # | Task | Req | File(s) | Status |
|---|---|---|---|---|
| 0.1 | Verify Node.js ≥ 18, npm, Git | — | — | ✅ Done |
| 0.2 | Install Angular CLI globally | — | — | ✅ Done |
| 0.3 | Install NestJS CLI (npx) | — | — | ✅ Done |
| 0.4 | Create monorepo folder + git init | — | `quickreserve/` | ✅ Done |
| 0.5 | Add `.github/copilot-instructions.md` | — | `.github/copilot-instructions.md` | ✅ Done |
| 0.6 | Add `.kiro/steering/` context files | — | `.kiro/steering/*.md` | ✅ Done |

---

## Phase 1 — Backend (NestJS)

| # | Task | Req | File(s) | Status |
|---|---|---|---|---|
| 1.1 | Scaffold NestJS project | — | `backend/` | ✅ Done |
| 1.2 | Install TypeORM + SQLite dependencies | — | `package.json` | ✅ Done |
| 1.3 | Configure AppModule with SQLite datasource | — | `app.module.ts` | ✅ Done |
| 1.4 | Create `User` entity with `UserRole` enum | REQ-05 | `entities/user.entity.ts` | ✅ Done |
| 1.5 | Create `Restaurant` entity | REQ-05, REQ-06 | `entities/restaurant.entity.ts` | ✅ Done |
| 1.6 | Create `Reservation` entity with `ReservationStatus` enum | REQ-03, REQ-08 | `entities/reservation.entity.ts` | ✅ Done |
| 1.7 | Create Auth DTOs (RegisterDto, LoginDto) | REQ-10 | `auth/dto/` | ✅ Done |
| 1.8 | Implement JWT strategy + bcrypt hashing | REQ-10 | `auth/jwt.strategy.ts`, `auth.service.ts` | ✅ Done |
| 1.9 | Implement `RolesGuard` + `@Roles()` decorator | REQ-05, REQ-07 | `common/roles.guard.ts`, `common/roles.decorator.ts` | ✅ Done |
| 1.10 | Implement Auth endpoints (register, login) | REQ-10 | `auth/auth.controller.ts` | ✅ Done |
| 1.11 | Implement Restaurant CRUD + search | REQ-01, REQ-05, REQ-06 | `restaurants/` | ✅ Done |
| 1.12 | Implement availability calculation | REQ-02, REQ-09 | `restaurants.service.ts#findOne` | ✅ Done |
| 1.13 | Implement Reservations create + mine | REQ-03, REQ-04 | `reservations/` | ✅ Done |
| 1.14 | Implement restaurant reservations dashboard | REQ-07 | `reservations.controller.ts#getByRestaurant` | ✅ Done |
| 1.15 | Implement status change (accept / cancel) | REQ-08 | `reservations.service.ts#changeStatus` | ✅ Done |
| 1.16 | Enforce availability before confirmation | REQ-09 | `reservations.service.ts#create` + `changeStatus` | ✅ Done |
| 1.17 | Enable CORS for Angular dev origin | — | `main.ts` | ✅ Done |
| 1.18 | Add global `ValidationPipe` | — | `main.ts` | ✅ Done |
| 1.19 | Run automated API tests (11/11 pass) | ALL | `test-api.ps1` | ✅ Done |

---

## Phase 2 — Frontend (Angular)

| # | Task | Req | File(s) | Status |
|---|---|---|---|---|
| 2.1 | Scaffold Angular project + Angular Material | — | `frontend/` | ✅ Done |
| 2.2 | Define TypeScript interfaces / models | — | `core/models/models.ts` | ✅ Done |
| 2.3 | Implement `AuthService` with Signals + localStorage | REQ-10 | `core/services/auth.service.ts` | ✅ Done |
| 2.4 | Implement `RestaurantService` (HTTP wrappers) | REQ-01, REQ-02 | `core/services/restaurant.service.ts` | ✅ Done |
| 2.5 | Implement `ReservationService` | REQ-03, REQ-04, REQ-07, REQ-08 | `core/services/reservation.service.ts` | ✅ Done |
| 2.6 | Implement `NotificationService` (in-app toast) | REQ-10 | `core/services/notification.service.ts` | ✅ Done |
| 2.7 | Implement `authInterceptor` (JWT Bearer header) | REQ-10 | `core/interceptors/auth.interceptor.ts` | ✅ Done |
| 2.8 | Implement route guards (auth, client, restaurant, guest) | REQ-05, REQ-07 | `core/guards/auth.guard.ts` | ✅ Done |
| 2.9 | Configure `provideHttpClient` + interceptor + routing | — | `app.config.ts`, `app.routes.ts` | ✅ Done |
| 2.10 | Build `LoginComponent` with role-based redirect | REQ-10 | `auth/login/` | ✅ Done |
| 2.11 | Build `RegisterComponent` with role selector | REQ-10 | `auth/register/` | ✅ Done |
| 2.12 | Build `RestaurantListComponent` with debounced search | REQ-01 | `restaurants/list/` | ✅ Done |
| 2.13 | Build `RestaurantDetailComponent` with live availability | REQ-02 | `restaurants/detail/` | ✅ Done |
| 2.14 | Build `ReservationFormComponent` | REQ-03 | `reservations/form/` | ✅ Done |
| 2.15 | Build `MyReservationsComponent` + cancel button | REQ-04, REQ-08 | `reservations/my-reservations/` | ✅ Done |
| 2.16 | Build `DashboardComponent` (tabs: restaurants + reservations) | REQ-05, REQ-06, REQ-07, REQ-08 | `dashboard/` | ✅ Done |
| 2.17 | Build `NotificationComponent` (top-right toast) | REQ-10 | `shared/components/notification/` | ✅ Done |
| 2.18 | Update main navbar with role-conditional links | — | `app.ts`, `app.html` | ✅ Done |

---

## Phase 3 — Spec-driven IDE comparison

| # | Task | Tool | File(s) | Status |
|---|---|---|
| 3.1 | Create `.kiro/steering/product.md` | Kiro | `.kiro/steering/product.md` | ✅ Done |
| 3.2 | Create `.kiro/steering/tech.md` | Kiro | `.kiro/steering/tech.md` | ✅ Done |
| 3.3 | Create `.kiro/steering/structure.md` | Kiro | `.kiro/steering/structure.md` | ✅ Done |
| 3.4 | Create Kiro spec `requirements.md` (EARS) | Kiro | `.kiro/specs/quickreserve/requirements.md` | ✅ Done |
| 3.5 | Create Kiro spec `design.md` | Kiro | `.kiro/specs/quickreserve/design.md` | ✅ Done |
| 3.6 | Create Kiro spec `tasks.md` (this file) | Kiro | `.kiro/specs/quickreserve/tasks.md` | ✅ Done |
| 3.7 | Create `guia-kiro.md` installation + demo guide | Kiro | `guia-kiro.md` | ✅ Done |

---

## Phase 4 — Verification

| # | Verification point | Req | Evidence | Status |
|---|---|---|---|---|
| 4.1 | Client can search restaurants by name/location | REQ-01 | `test-api.ps1` step 6 ✅ | ✅ Done |
| 4.2 | Availability shown on restaurant profile | REQ-02 | `test-api.ps1` step 7 ✅ | ✅ Done |
| 4.3 | Client can create reservation → status=pending | REQ-03 | `test-api.ps1` step 8 ✅ | ✅ Done |
| 4.4 | Client can view own reservations | REQ-04 | `test-api.ps1` step 9 ✅ | ✅ Done |
| 4.5 | Restaurant can register + create its profile | REQ-05 | `test-api.ps1` steps 1,4,5 ✅ | ✅ Done |
| 4.6 | Restaurant can update its profile | REQ-06 | PUT endpoint available (manual) | ✅ Done |
| 4.7 | Restaurant sees dashboard with reservations | REQ-07 | `test-api.ps1` step 10 ✅ | ✅ Done |
| 4.8 | Restaurant accepts reservation → confirmed | REQ-08 | `test-api.ps1` step 11 ✅ | ✅ Done |
| 4.9 | Client cancels reservation → cancelled | REQ-08 | `test-api.ps1` step 13 ✅ | ✅ Done |
| 4.10 | Availability decreases after confirmation | REQ-09 | `test-api.ps1` step 12 ✅ | ✅ Done |
| 4.11 | Availability recovers after cancellation | REQ-09 | `test-api.ps1` step 14 ✅ | ✅ Done |
| 4.12 | Only registered users can reserve | REQ-10 | `authGuard` + `401` response without token ✅ | ✅ Done |

---

## Traceability matrix summary

```
REQ-01  Search restaurants   →  GET /api/restaurants?search=  →  RestaurantListComponent
REQ-02  Restaurant profile   →  GET /api/restaurants/:id       →  RestaurantDetailComponent
REQ-03  Create reservation   →  POST /api/reservations         →  ReservationFormComponent
REQ-04  View own reserv.     →  GET /api/reservations/mine     →  MyReservationsComponent
REQ-05  Restaurant register  →  POST /api/auth/register        →  RegisterComponent (role=RESTAURANT)
REQ-06  Update profile       →  PUT /api/restaurants/:id       →  DashboardComponent (tab 1)
REQ-07  Restaurant dashboard →  GET /api/reservations/restaurant/:id  →  DashboardComponent (tab 2)
REQ-08  Accept / Cancel      →  PATCH /api/reservations/:id/status   →  Dashboard + MyReservations
REQ-09  Availability control →  Business rule in reservations.service.ts
REQ-10  Registration & auth  →  POST /api/auth/register + login       →  Auth module + guards
```
