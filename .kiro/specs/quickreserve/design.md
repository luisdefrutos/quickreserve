# QuickReserve — Technical Design

> Phase: Design
> Based on: requirements.md (EARS)
> Stack: Angular 17+ / NestJS 11 / TypeORM / SQLite

---

## System Overview

QuickReserve is a fullstack web application with a clear separation between a REST API backend and a Single Page Application frontend. All data is persisted in a local SQLite file via TypeORM.

```
[Browser :4200]  ──HTTP REST + JWT──►  [NestJS API :3000]  ──TypeORM──►  [SQLite file]
  Angular 17+                            NestJS 11
  Angular Material                       Auth / Restaurants / Reservations modules
  Signals + Lazy routes                  JwtAuthGuard + RolesGuard
```

---

## Domain Model

### Entities

#### User
```
id            INTEGER PK auto
name          TEXT NOT NULL
email         TEXT UNIQUE NOT NULL
password      TEXT NOT NULL          -- bcrypt hash, never plaintext
phone         TEXT NULLABLE
role          TEXT NOT NULL          -- 'CLIENT' | 'RESTAURANT'
created_at    DATETIME auto
```

#### Restaurant
```
id            INTEGER PK auto
name          TEXT NOT NULL
location      TEXT NOT NULL
opening_hours TEXT NULLABLE          -- JSON serialized: {"lunes":"12:00-23:00",...}
total_tables  INTEGER NOT NULL       -- capacity for availability calculation
owner_id      INTEGER FK → users.id
created_at    DATETIME auto
```

#### Reservation
```
id                INTEGER PK auto
restaurant_id     INTEGER FK → restaurants.id
client_id         INTEGER FK → users.id
date              TEXT NOT NULL      -- format: YYYY-MM-DD
time              TEXT NOT NULL      -- format: HH:MM
guests            INTEGER NOT NULL
status            TEXT NOT NULL      -- 'pending' | 'confirmed' | 'cancelled'
status_changed_at DATETIME NULLABLE  -- timestamp of last status change
created_at        DATETIME auto
```

### Relationships
- One User (RESTAURANT role) → many Restaurants
- One Restaurant → many Reservations
- One User (CLIENT role) → many Reservations

---

## Backend Architecture (NestJS)

### Module structure
```
src/
├── entities/
│   ├── user.entity.ts
│   ├── restaurant.entity.ts
│   └── reservation.entity.ts
├── auth/
│   ├── auth.module.ts
│   ├── auth.controller.ts    POST /api/auth/register, POST /api/auth/login
│   ├── auth.service.ts       bcrypt hash, JWT sign
│   ├── jwt.strategy.ts       validates Bearer token, loads User
│   └── dto/
│       ├── register.dto.ts
│       └── login.dto.ts
├── restaurants/
│   ├── restaurants.module.ts
│   ├── restaurants.controller.ts
│   ├── restaurants.service.ts
│   └── dto/
│       ├── create-restaurant.dto.ts
│       └── update-restaurant.dto.ts
├── reservations/
│   ├── reservations.module.ts
│   ├── reservations.controller.ts
│   ├── reservations.service.ts
│   └── dto/
│       └── create-reservation.dto.ts
└── common/
    ├── roles.guard.ts         checks @Roles() decorator vs user.role
    └── roles.decorator.ts     @Roles(UserRole.CLIENT)
```

### Key business rules

**Availability calculation (Req 9)**
```typescript
availability = restaurant.total_tables
             - COUNT(reservations
                     WHERE restaurant_id = X
                       AND date = Y
                       AND time = Z
                       AND status = 'confirmed')
```
If `availability <= 0` → throw `BadRequestException` (400).

**Status transition rules (Req 8)**
```
CLIENT:     pending → cancelled           (own reservations only)
RESTAURANT: pending → confirmed           (own restaurant only)
            pending → cancelled
            confirmed → cancelled
Anyone:     cancelled → (any)             BLOCKED — already cancelled
```

**Auth flow**
1. `POST /api/auth/login` → returns `{ access_token, user }`
2. Client stores token in `localStorage`
3. Angular `HttpInterceptor` adds `Authorization: Bearer <token>` to every request
4. NestJS `JwtStrategy` validates token and attaches `User` to request
5. `RolesGuard` reads `@Roles()` decorator and checks `user.role`

### API endpoints

| Method | Path | Auth | Role | Implements |
|---|---|---|---|---|
| POST | /api/auth/register | No | — | User creation |
| POST | /api/auth/login | No | — | JWT issuance |
| GET | /api/restaurants | No | — | Req 1 |
| GET | /api/restaurants/:id | No | — | Req 2 |
| POST | /api/restaurants | JWT | RESTAURANT | Req 5 |
| PUT | /api/restaurants/:id | JWT | RESTAURANT | Req 6 |
| GET | /api/restaurants/owner/mine | JWT | RESTAURANT | Dashboard |
| POST | /api/reservations | JWT | CLIENT | Req 3 |
| GET | /api/reservations/mine | JWT | CLIENT | Req 4 |
| GET | /api/reservations/restaurant/:id | JWT | RESTAURANT | Req 7 |
| PATCH | /api/reservations/:id/status | JWT | CLIENT\|RESTAURANT | Req 8 |

---

## Frontend Architecture (Angular 17+)

### Module / feature structure
```
src/app/
├── core/
│   ├── models/models.ts          User, Restaurant, Reservation, AuthResponse
│   ├── services/
│   │   ├── auth.service.ts       Signals: currentUser, isLoggedIn, isClient, isRestaurant
│   │   ├── restaurant.service.ts HttpClient wrappers for restaurant endpoints
│   │   ├── reservation.service.ts
│   │   └── notification.service.ts  in-app toast via Signal
│   ├── interceptors/
│   │   └── auth.interceptor.ts   adds Authorization header
│   └── guards/
│       └── auth.guard.ts         authGuard, clientGuard, restaurantGuard, guestGuard
├── auth/
│   ├── login/login.component.ts
│   └── register/register.component.ts
├── restaurants/
│   ├── list/restaurant-list.component.ts    Req 1 — search with debounce
│   └── detail/restaurant-detail.component.ts  Req 2 — profile + live availability
├── reservations/
│   ├── form/reservation-form.component.ts   Req 3
│   └── my-reservations/my-reservations.component.ts  Req 4
├── dashboard/
│   └── dashboard.component.ts    Req 5,6,7,8 — tabs: My Restaurants / Reservations
└── shared/
    └── components/notification/notification.component.ts  in-app toast
```

### Routing (lazy loading)
```typescript
/                   → redirect to /restaurants
/restaurants        → RestaurantListComponent       (public)
/restaurants/:id    → RestaurantDetailComponent     (public)
/login              → LoginComponent               (guestGuard)
/register           → RegisterComponent            (guestGuard)
/reserve/:id        → ReservationFormComponent     (authGuard + clientGuard)
/my-reservations    → MyReservationsComponent      (authGuard + clientGuard)
/dashboard          → DashboardComponent           (authGuard + restaurantGuard)
**                  → redirect to /restaurants
```

### State management
Angular Signals (no NgRx needed for this scope):
- `AuthService`: `currentUser`, `isLoggedIn`, `isClient`, `isRestaurant` — persisted in `localStorage`
- `NotificationService`: `notification` signal — auto-clears after 4 seconds
- Each component manages its own loading/data signals

---

## Security considerations

| Concern | Implementation |
|---|---||
| Password storage | bcrypt with salt rounds = 10 |
| Token expiry | JWT expires in 24h |
| Authorization | `RolesGuard` on every protected endpoint |
| Input validation | `class-validator` DTOs on backend; Angular `ReactiveFormsModule` on frontend |
| CORS | Restricted to `http://localhost:4200` in dev |
| SQL injection | N/A — TypeORM parameterized queries only |
| Ownership checks | Service layer verifies `restaurant.owner_id === user.id` before any mutation |

---

## Non-functional targets (from RNF section of requirements)

| Metric | Target | How |
|---|---|---|
| Search response | < 2s | SQLite index on name/location; Angular debounce 400ms |
| Reservation creation | < 3s | Single transaction with availability check |
| Profile load | < 1.5s | Single query with optional availability join |
| Concurrent users | 100+ | Stateless JWT; SQLite suitable for demo scale |


---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│  Browser (Angular SPA — localhost:4200)                         │
│  ┌───────────┐  ┌───────────────┐  ┌────────────────────────┐  │
│  │  Auth     │  │  Restaurants  │  │  Reservations          │  │
│  │  Pages    │  │  Pages        │  │  Pages + Dashboard     │  │
│  └─────┬─────┘  └──────┬────────┘  └───────────┬────────────┘  │
│        │               │                        │               │
│  ┌─────▼───────────────▼────────────────────────▼────────────┐  │
│  │  Core Layer: Services (Signals) + Interceptor + Guards    │  │
│  └──────────────────────────┬────────────────────────────────┘  │
└─────────────────────────────┼───────────────────────────────────┘
                              │  HTTP + JWT Bearer
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│  NestJS API (localhost:3000)                                    │
│  ┌──────────┐  ┌──────────────┐  ┌────────────────────────┐   │
│  │  Auth    │  │  Restaurants │  │  Reservations          │   │
│  │  Module  │  │  Module      │  │  Module                │   │
│  └─────┬────┘  └──────┬───────┘  └───────────┬────────────┘   │
│        │              │                       │                 │
│  ┌─────▼──────────────▼───────────────────────▼─────────────┐  │
│  │  TypeORM Repository Layer                                 │  │
│  └──────────────────────────────────────────────────────────┘  │
│                              │                                  │
└──────────────────────────────┼──────────────────────────────────┘
                               ▼
                     ┌──────────────────┐
                     │  SQLite          │
                     │  quickreserve.db │
                     └──────────────────┘
```

---

## Data Models

### User

```typescript
@Entity()
export class User {
  @PrimaryGeneratedColumn() id: number;
  @Column({ unique: true }) email: string;
  @Column() password: string;          // bcrypt hash
  @Column({ type: 'text', enum: UserRole }) role: UserRole;
  @OneToOne(() => Restaurant, r => r.owner, { nullable: true }) restaurant: Restaurant;
  @OneToMany(() => Reservation, r => r.client) reservations: Reservation[];
}

enum UserRole { CLIENT = 'CLIENT', RESTAURANT = 'RESTAURANT' }
```

### Restaurant

```typescript
@Entity()
export class Restaurant {
  @PrimaryGeneratedColumn() id: number;
  @Column() name: string;
  @Column() location: string;
  @Column() total_tables: number;
  @Column({ type: 'text' }) opening_hours: string;  // JSON string
  @OneToOne(() => User) @JoinColumn() owner: User;
  @OneToMany(() => Reservation, r => r.restaurant) reservations: Reservation[];
}
```

### Reservation

```typescript
@Entity()
export class Reservation {
  @PrimaryGeneratedColumn() id: number;
  @Column({ type: 'date' }) date: string;
  @Column({ type: 'time' }) time: string;
  @Column() party_size: number;
  @Column({ type: 'text', enum: ReservationStatus, default: 'pending' }) status: ReservationStatus;
  @Column({ type: 'datetime', nullable: true }) status_changed_at: Date;
  @ManyToOne(() => Restaurant, r => r.reservations) restaurant: Restaurant;
  @ManyToOne(() => User, u => u.reservations) client: User;
  @CreateDateColumn() created_at: Date;
}

enum ReservationStatus { PENDING = 'pending', CONFIRMED = 'confirmed', CANCELLED = 'cancelled' }
```

---

## API Endpoints

| Method | Path | Auth | Role | Description |
|--------|------|------|------|-------------|
| POST | `/api/auth/register` | No | — | Register user (CLIENT or RESTAURANT) |
| POST | `/api/auth/login` | No | — | Login → JWT token |
| GET | `/api/restaurants` | No | — | List all (optional `?search=x`) |
| GET | `/api/restaurants/:id` | No | — | Profile + availability (`?date=&time=`) |
| POST | `/api/restaurants` | Yes | RESTAURANT | Create restaurant |
| PUT | `/api/restaurants/:id` | Yes | RESTAURANT | Update own restaurant |
| GET | `/api/restaurants/owner/mine` | Yes | RESTAURANT | Get own restaurant |
| POST | `/api/reservations` | Yes | CLIENT | Create reservation |
| GET | `/api/reservations/mine` | Yes | CLIENT | My reservations |
| GET | `/api/reservations/restaurant/:id` | Yes | RESTAURANT | Restaurant's reservations |
| PATCH | `/api/reservations/:id/status` | Yes | CLIENT/RESTAURANT | Change status |

---

## Sequence Diagrams

### Reservation Creation Flow

```
Client Browser          Angular Service         NestJS API              SQLite
      │                       │                      │                     │
      │──[click Reserve]──────►│                      │                     │
      │                       │──POST /reservations──►│                     │
      │                       │                      │──SELECT COUNT(*)────►│
      │                       │                      │◄──confirmed count────│
      │                       │                      │                     │
      │                       │                      │  [if available]      │
      │                       │                      │──INSERT reservation──►│
      │                       │                      │◄────success──────────│
      │                       │◄──201 Created─────────│                     │
      │◄──toast + redirect────│                      │                     │
      │                       │                      │                     │
      │                       │                      │  [if NOT available]  │
      │                       │◄──400 Bad Request─────│                     │
      │◄──toast error─────────│                      │                     │
```

### Restaurant Accept/Cancel Flow

```
Restaurant Browser      Angular Service         NestJS API              SQLite
      │                       │                      │                     │
      │──[click Accept]───────►│                      │                     │
      │                       │──PATCH /status────────►│                     │
      │                       │                      │──verify ownership───►│
      │                       │                      │◄────confirmed────────│
      │                       │                      │──UPDATE status───────►│
      │                       │                      │──record timestamp────►│
      │                       │◄──200 OK──────────────│                     │
      │◄──dashboard refresh───│                      │                     │
```

---

## Frontend Component Hierarchy

```
AppComponent (toolbar, routing)
├── NotificationComponent (fixed overlay, Toast signals)
│
├── /login          → LoginComponent
├── /register       → RegisterComponent
│
├── /restaurants    → RestaurantListComponent
│                     [search input, MatCard grid]
│
├── /restaurants/:id → RestaurantDetailComponent
│                       [profile, date+time picker, availability, Reserve button]
│
├── /reserve/:id    → ReservationFormComponent   (CLIENT guard)
│                       [date, time, party_size form]
│
├── /my-reservations → MyReservationsComponent   (CLIENT guard)
│                        [list with status chips, cancel button]
│
└── /dashboard      → DashboardComponent          (RESTAURANT guard)
                        ├── Tab: Mis Restaurantes  (create / view form)
                        └── Tab: Reservas          (filter, accept, cancel)
```

---

## Angular State Management

All state lives in services using Angular Signals:

```typescript
// auth.service.ts
_currentUser = signal<User | null>(null);
_token = signal<string | null>(null);
isLoggedIn = computed(() => !!this._currentUser());
isClient = computed(() => this._currentUser()?.role === UserRole.CLIENT);
isRestaurant = computed(() => this._currentUser()?.role === UserRole.RESTAURANT);
```

```typescript
// notification.service.ts
message = signal<Notification | null>(null);
show(type, text) { /* auto-dismisses after 4000ms */ }
```

---

## Security Approach

| Risk | Mitigation |
|------|-----------|
| Broken access control | `RolesGuard` + `JwtAuthGuard` on all write endpoints; ownership check before update/delete |
| Password exposure | bcrypt hash (rounds=10); password field excluded from all API responses |
| SQL injection | TypeORM parameterized queries; no raw SQL |
| XSS | Angular's template binding auto-escapes HTML; `ValidationPipe` with `whitelist:true` strips unknown fields |
| Token theft | JWT 24h expiry; stored in `localStorage` (acceptable for demo scope) |
| CORS | Restricted to `http://localhost:4200` only |

---

## Error Handling Strategy

| Layer | Approach |
|-------|---------|
| DTO validation | `class-validator` decorators → NestJS returns `400` with field errors |
| Business logic | Service throws `BadRequestException` / `NotFoundException` / `ForbiddenException` |
| Frontend HTTP | `catchError` in service methods → calls `NotificationService.show('error', ...)` |
| 401 Unauthorized | `authGuard` redirects to `/login`; interceptor passes 401 through |

---

## Unit Testing Strategy

| Module | What to test |
|--------|-------------|
| `auth.service` | register (duplicate email), login (wrong password), JWT payload |
| `restaurants.service` | findAll with search filter, availability calculation formula |
| `reservations.service` | create with availability=0 → reject, changeStatus ownership check |
| Angular `auth.service` | signal state after login / logout |
| Angular `authGuard` | redirect when unauthenticated, role mismatch |
