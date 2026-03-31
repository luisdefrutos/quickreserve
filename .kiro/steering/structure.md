---
inclusion: always
---

# QuickReserve — Project Structure

## Monorepo Layout

```
quickreserve/               ← git root
├── backend/                ← NestJS API (port 3000)
│   └── src/
│       ├── app.module.ts   ← root module (TypeORM + all feature modules)
│       ├── main.ts         ← bootstrap (CORS, ValidationPipe)
│       ├── entities/
│       │   ├── user.entity.ts
│       │   ├── restaurant.entity.ts
│       │   └── reservation.entity.ts
│       ├── auth/           ← JWT auth module
│       │   ├── auth.controller.ts
│       │   ├── auth.service.ts
│       │   ├── auth.module.ts
│       │   └── jwt.strategy.ts
│       ├── restaurants/    ← restaurant CRUD + availability
│       │   ├── restaurants.controller.ts
│       │   ├── restaurants.service.ts
│       │   ├── restaurants.module.ts
│       │   ├── create-restaurant.dto.ts
│       │   └── update-restaurant.dto.ts
│       ├── reservations/   ← reservation lifecycle
│       │   ├── reservations.controller.ts
│       │   ├── reservations.service.ts
│       │   ├── reservations.module.ts
│       │   └── create-reservation.dto.ts
│       └── common/
│           ├── roles.guard.ts
│           └── roles.decorator.ts
│
├── frontend/               ← Angular SPA (port 4200)
│   └── src/app/
│       ├── core/
│       │   ├── models/models.ts       ← shared TypeScript interfaces
│       │   ├── services/              ← auth, restaurant, reservation, notification
│       │   ├── interceptors/          ← authInterceptor (adds JWT header)
│       │   └── guards/                ← authGuard, clientGuard, restaurantGuard, guestGuard
│       ├── auth/
│       │   ├── login/
│       │   └── register/
│       ├── restaurants/
│       │   ├── list/                  ← public restaurant search page
│       │   └── detail/                ← profile + availability check
│       ├── reservations/
│       │   ├── form/                  ← create-reservation page (CLIENT only)
│       │   └── my-reservations/       ← client reservation history
│       ├── dashboard/                 ← restaurant management (RESTAURANT only)
│       ├── shared/components/
│       │   └── notification/          ← in-app toast
│       ├── app.config.ts              ← providers (router, http, animations)
│       ├── app.routes.ts              ← lazy-loaded route definitions
│       ├── app.ts                     ← root component (toolbar navbar)
│       └── app.html
│
├── .kiro/
│   ├── steering/                     ← always-loaded Kiro context
│   │   ├── product.md
│   │   ├── tech.md
│   │   └── structure.md
│   └── specs/
│       └── quickreserve/             ← feature spec for the whole app
│           ├── requirements.md
│           ├── design.md
│           └── tasks.md
│
├── .github/
│   └── copilot-instructions.md       ← VS Code Copilot equivalent context
│
├── requirements.md                   ← original Spanish requirements document
├── test-api.ps1                      ← PowerShell API smoke tests (11 tests)
├── guia-extensiones.md               ← SQLite Viewer + Thunder Client guide
├── guia-kiro.md                      ← Kiro IDE installation & workflow guide
└── README.md                         ← full onboarding documentation
```

## Naming Conventions

| Artifact | Convention | Example |
|----------|-----------|---------|
| NestJS entity | `kebab-case.entity.ts` | `user.entity.ts` |
| NestJS DTO | `kebab-case.dto.ts` | `create-reservation.dto.ts` |
| Angular component | `kebab-case.component.ts` | `restaurant-list.component.ts` |
| Angular service | `kebab-case.service.ts` | `auth.service.ts` |
| Angular guard | `kebab-case.guard.ts` | `auth.guard.ts` |
| Angular interceptor | `kebab-case.interceptor.ts` | `auth.interceptor.ts` |

## Key Patterns

- **Availability formula**: `available = total_tables − COUNT(confirmed reservations WHERE restaurant_id = X AND date = D AND time = T)`
- `opening_hours` stored as JSON string in SQLite (`JSON.stringify` / `JSON.parse`)
- `UserRole` enum: `CLIENT` | `RESTAURANT`
- `ReservationStatus` enum: `pending` | `confirmed` | `cancelled`
- Angular services use **Signals** (`signal()`, `computed()`) for reactive state
- All Angular components are **standalone** (no NgModules)
