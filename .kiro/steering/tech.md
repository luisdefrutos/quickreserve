---
inclusion: always
---

# QuickReserve — Technology Stack

## Runtime

| Layer | Technology | Version |
|-------|-----------|---------|
| Backend framework | **NestJS** | 11.x |
| Frontend framework | **Angular** | 17+ (CLI 21.x) |
| Language | **TypeScript** | 5.x (strict) |
| Runtime | **Node.js** | 24.x |
| Database | **SQLite** (via TypeORM) | — |
| ORM | **TypeORM** | synchronize: true |

## Key Libraries

### Backend (`backend/`)
- `@nestjs/typeorm` + `typeorm` + `sqlite3` — database
- `@nestjs/jwt` + `@nestjs/passport` + `passport-jwt` — authentication
- `bcrypt` — password hashing (salt rounds: 10)
- `class-validator` + `class-transformer` — DTO validation

### Frontend (`frontend/`)
- `@angular/material` — UI component library
- Angular Signals — reactive state (no NgRx)
- Standalone components — no NgModules
- Functional interceptors / guards
- Lazy-loaded routes

## Authentication

- JWT Bearer tokens, 24-hour expiry
- Secret constant defined in `jwt.strategy.ts`
- Roles: `CLIENT` | `RESTAURANT` stored in DB enum and JWT payload

## API Conventions

- Base URL: `http://localhost:3000`
- All routes prefixed with `/api` where applicable
- Auth routes: `POST /api/auth/register`, `POST /api/auth/login`
- Public routes: `GET /restaurants`, `GET /restaurants/:id`
- Protected routes require `Authorization: Bearer <token>` header
- Global `ValidationPipe` with `whitelist: true` and `transform: true`
- CORS enabled for `http://localhost:4200`

## Development Environment

- Package manager: **npm** (v11.x)
- Angular CLI: `ng serve` (port 4200)
- NestJS CLI: `npx nest` / `npm run start:dev` (port 3000)
- SQLite file: `backend/quickreserve.sqlite`
- Git: initialized at monorepo root

## Code Style Rules

- Use `inject()` function for dependency injection in Angular (not constructor)
- Angular components: standalone, `changeDetection: ChangeDetectionStrategy.OnPush` preferred
- NestJS services: constructor injection
- Always use TypeScript strict mode; no `any` unless unavoidable
- DTOs must use class-validator decorators
- NestJS entities must use TypeORM decorators
