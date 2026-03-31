# QuickReserve — Sistema de Reservas de Restaurantes

Sistema fullstack para gestionar reservas de restaurantes. Los clientes buscan restaurantes y reservan mesas; los restaurantes gestionan su perfil y sus reservas.

---

## Índice

1. [Requisitos previos](#1-requisitos-previos)
2. [Estructura del proyecto](#2-estructura-del-proyecto)
3. [Instalación desde cero](#3-instalación-desde-cero)
4. [Arrancar los servidores](#4-arrancar-los-servidores)
5. [Acceder a la aplicación](#5-acceder-a-la-aplicación)
6. [Flujo de prueba manual — paso a paso](#6-flujo-de-prueba-manual--paso-a-paso)
7. [Arquitectura técnica](#7-arquitectura-técnica)
8. [Endpoints de la API](#8-endpoints-de-la-api)
9. [Base de datos](#9-base-de-datos)
10. [Herramientas de desarrollo](#10-herramientas-de-desarrollo)
11. [Solución de problemas comunes](#11-solución-de-problemas-comunes)

---

## 1. Requisitos previos

Instala lo siguiente antes de empezar:

| Herramienta | Versión mínima | Verificar | Descargar |
|---|---|---|---|
| Node.js | 20 LTS | `node -v` | nodejs.org |
| npm | 9+ | `npm -v` | (incluido con Node) |
| Angular CLI | 17+ | `ng version` | `npm install -g @angular/cli` |
| NestJS CLI | 10+ | `npx nest -v` | `npm install -g @nestjs/cli` |
| Git | cualquiera | `git --version` | git-scm.com |

**Verificación rápida** — ejecuta esto en PowerShell para ver qué tienes:
```powershell
node -v; npm -v; ng version 2>$null | Select-String "Angular CLI"; npx nest -v; git --version
```

---

## 2. Estructura del proyecto

```
quickreserve/
├── .github/
│   └── copilot-instructions.md   ← instrucciones para GitHub Copilot
├── backend/                      ← API REST con NestJS
│   ├── src/
│   │   ├── entities/             ← User, Restaurant, Reservation (TypeORM)
│   │   ├── auth/                 ← registro, login, JWT
│   │   ├── restaurants/          ← CRUD restaurantes + búsqueda
│   │   ├── reservations/         ← crear, listar, aceptar/cancelar
│   │   └── common/               ← guards y decoradores de roles
│   ├── quickreserve.sqlite       ← base de datos (se crea automáticamente)
│   └── package.json
├── frontend/                     ← SPA con Angular 17 + Angular Material
│   └── src/app/
│       ├── core/                 ← servicios, interceptors, guards, modelos
│       ├── auth/                 ← login, registro
│       ├── restaurants/          ← lista y detalle
│       ├── reservations/         ← formulario y mis reservas
│       ├── dashboard/            ← panel del restaurante
│       └── shared/               ← componentes reutilizables (notificaciones)
├── requirements.md               ← especificaciones funcionales (fuente de verdad)
├── test-api.ps1                  ← script de prueba automatizada del API
└── guia-extensiones.md           ← guía de SQLite Viewer y Thunder Client
```

---

## 3. Instalación desde cero

> Sigue estos pasos solo si acabas de clonar el repositorio. Si ya tienes los `node_modules`, ve directamente al paso 4.

### Clonar el repositorio
```bash
git clone <url-del-repositorio>
cd quickreserve
```

### Instalar dependencias del backend
```powershell
cd backend
npm install
cd ..
```

### Instalar dependencias del frontend
```powershell
cd frontend
npm install
cd ..
```

---

## 4. Arrancar los servidores

> ⚠️ Necesitas **dos terminales abiertas** — una para el backend y otra para el frontend.

### Terminal 1 — Backend (API)
```powershell
cd C:\ProyectosRepositorio\quickreserve\backend
npm run start:dev
```
Verás en la consola:
```
QuickReserve API corriendo en http://localhost:3000
```
La primera vez que arranca, TypeORM crea automáticamente el fichero `quickreserve.sqlite` con las tablas `users`, `restaurants` y `reservations`.

### Terminal 2 — Frontend
```powershell
cd C:\ProyectosRepositorio\quickreserve\frontend
ng serve --open
```
El flag `--open` abre automáticamente el navegador. Si no lo quieres:
```powershell
ng serve
```
Verás:
```
➜  Local:   http://localhost:4200/
```

### Verificar que todo está corriendo
```powershell
# Comprobar backend
Invoke-RestMethod -Uri "http://localhost:3000/api/restaurants"

# Comprobar frontend (debe devolver 200)
(Invoke-WebRequest -Uri "http://localhost:4200" -UseBasicParsing).StatusCode
```

---

## 5. Acceder a la aplicación

| URL | Descripción |
|---|---|
| http://localhost:4200 | Aplicación web (frontend) |
| http://localhost:3000/api | API REST (backend) |

### Rutas disponibles en la app

| Ruta | Acceso | Descripción |
|---|---|---|
| `/restaurants` | Público | Lista de restaurantes con búsqueda |
| `/restaurants/:id` | Público | Perfil del restaurante + disponibilidad |
| `/register` | Solo invitados | Crear cuenta (cliente o restaurante) |
| `/login` | Solo invitados | Iniciar sesión |
| `/reserve/:id` | Solo CLIENT | Formulario para hacer una reserva |
| `/my-reservations` | Solo CLIENT | Historial y estado de mis reservas |
| `/dashboard` | Solo RESTAURANT | Gestión de restaurante y reservas recibidas |

---

## 6. Flujo de prueba manual — paso a paso

Sigue este flujo completo en el navegador para verificar todos los requisitos.

---

### PASO 1 — Crear una cuenta de RESTAURANTE

1. Abre http://localhost:4200/register
2. Rellena:
   - **Nombre**: `La Trattoria`
   - **Email**: `mario@restaurant.com`
   - **Contraseña**: `secret123`
   - **Teléfono**: `600123456` (opcional)
   - **Tipo de cuenta**: `Restaurante — quiero gestionar reservas`
3. Pulsa **Registrarse**
4. Serás redirigido al Login

✅ **Verifica**: en SQLite Viewer (`backend/quickreserve.sqlite` → tabla `users`) debe aparecer el usuario con `role = RESTAURANT` y la contraseña como hash bcrypt.

---

### PASO 2 — Crear una cuenta de CLIENTE

1. Ve a http://localhost:4200/register
2. Rellena:
   - **Nombre**: `Ana García`
   - **Email**: `ana@client.com`
   - **Contraseña**: `secret123`
   - **Tipo de cuenta**: `Cliente — quiero hacer reservas`
3. Pulsa **Registrarse**

---

### PASO 3 — Login como RESTAURANTE y crear restaurante

1. Ve a http://localhost:4200/login
2. Entra con `mario@restaurant.com` / `secret123`
3. Serás redirigido automáticamente al **Dashboard**
4. En el Dashboard, pestaña **Mis Restaurantes**:
   - Pulsa **+ Registrar restaurante**
   - Rellena nombre, ubicación y número de mesas
   - Pulsa **Guardar**

✅ **Verifica (Req 5 y 6)**: el restaurante aparece en la lista. En SQLite Viewer, tabla `restaurants`, verifica que tiene el `owner_id` correcto.

---

### PASO 4 — Cerrar sesión y explorar como visitante

1. Pulsa **Cerrar sesión** en la barra superior
2. Ve a http://localhost:4200/restaurants
3. Verás el listado de restaurantes sin estar logueado

✅ **Verifica (Req 1)**: la lista es pública y muestra nombre y ubicación.

4. Escribe en el buscador parte del nombre o la ubicación
✅ **Verifica**: los resultados se filtran en tiempo real.

5. Si no hay coincidencias, el buscador muestra **"No se encontraron restaurantes"**
✅ **Verifica (Req 1, criterio 4)**.

---

### PASO 5 — Ver perfil del restaurante con disponibilidad

1. Haz clic en **Ver detalle** de cualquier restaurante
2. Verás: nombre, ubicación, mesas totales, horarios

✅ **Verifica (Req 2)**: el `Perfil_Restaurante` incluye todos los campos requeridos.

3. Selecciona una **fecha** y una **hora** en los selectores
4. Aparecerá un indicador verde: `✅ N mesas disponibles` o rojo: `❌ Sin disponibilidad`

✅ **Verifica (Req 2, criterio 5)**: la disponibilidad se muestra en tiempo real.

---

### PASO 6 — Login como CLIENTE y hacer una reserva

1. Ve a http://localhost:4200/login
2. Entra con `ana@client.com` / `secret123`
3. Serás redirigido a la lista de restaurantes
4. Abre el detalle de un restaurante, selecciona fecha y hora
5. Pulsa **Reservar mesa**
6. Aparecerá el formulario con fecha/hora pre-rellenada
7. Ajusta el número de comensales y pulsa **Confirmar reserva**

✅ **Verifica (Req 3)**:
- La reserva se crea con `status = pending`
- Recibes la notificación: *"Reserva #X creada. Pendiente de confirmación del restaurante"*
- Serás redirigido a **Mis Reservas**

✅ **Verifica (Req 10)**: en SQLite Viewer, tabla `reservations`, aparece la nueva reserva.

---

### PASO 7 — Ver mis reservas como cliente

1. Ve a http://localhost:4200/my-reservations (o por el menú)
2. Verás la reserva con estado **Pendiente** (naranja)

✅ **Verifica (Req 4, criterio 4)**: el cliente puede consultar el estado de sus reservas.

---

### PASO 8 — Login como RESTAURANTE y gestionar reservas

1. Cierra sesión
2. Entra con `mario@restaurant.com` / `secret123`
3. Ve al **Dashboard** → pestaña **Reservas**
4. Verás la reserva pendiente con nombre y email del cliente

✅ **Verifica (Req 7)**:
- Se muestra fecha, hora, comensales y estado
- Los filtros de fecha y estado funcionan

5. Pulsa **✅ Aceptar** en la reserva
6. La reserva cambia a `Confirmada` (verde)

✅ **Verifica (Req 8)**:
- El estado cambia a `confirmed`
- En SQLite Viewer, el campo `status_changed_at` tiene la fecha del cambio

---

### PASO 9 — Verificar notificación in-app al cliente (Req 4)

1. Cierra sesión
2. Entra como cliente (`ana@client.com`)
3. Ve a **Mis Reservas**
4. La reserva ahora muestra `✅ Confirmada` (verde)

✅ **Verifica (Req 4, criterios 1-3)**: el cliente ve el cambio de estado (notificación in-app).

---

### PASO 10 — Probar validación de disponibilidad (Req 9)

Para probar la sobrerreserva de forma rápida:

1. Edita el restaurante desde el Dashboard y ponle `total_tables = 1`
2. Crea una reserva como cliente para una fecha/hora concreta → se acepta → queda confirmada
3. Intenta crear otra reserva para la misma fecha y hora
4. Recibirás el error: **"No hay mesas disponibles para la fecha y hora seleccionadas"**

✅ **Verifica (Req 9)**: la sobrerreserva está bloqueada.

---

### PASO 11 — Cancelar una reserva

**Como cliente:**
1. Ve a **Mis Reservas**
2. Pulsa **Cancelar** en cualquier reserva
3. La reserva pasa a estado `Cancelada`
4. La disponibilidad del restaurante se recupera

**Como restaurante:**
1. Ve al **Dashboard** → **Reservas**
2. En una reserva pendiente, pulsa **❌ Cancelar**

✅ **Verifica (Req 8 y 9)**: cualquiera puede cancelar y la disponibilidad se recalcula.

---

### Prueba automatizada del API

Para ejecutar todos los tests de backend sin la UI:
```powershell
powershell -ExecutionPolicy Bypass -File C:\ProyectosRepositorio\quickreserve\test-api.ps1
```
Resultado esperado: **11/11 tests pasados**.

---

## 7. Arquitectura técnica

```
┌──────────────────────────────────────────────────┐
│              NAVEGADOR  (puerto 4200)             │
│                                                   │
│  Angular 17+ (Standalone Components)             │
│  ├── Angular Material (UI)                        │
│  ├── HttpClient + JWT Interceptor                 │
│  ├── Signals (estado reactivo)                    │
│  └── Lazy Loading (rutas)                         │
└──────────────────────┬───────────────────────────┘
                       │ HTTP REST + JWT Bearer
┌──────────────────────▼───────────────────────────┐
│              BACKEND  (puerto 3000)               │
│                                                   │
│  NestJS 11 + TypeScript                           │
│  ├── Módulo Auth     → JWT + bcrypt               │
│  ├── Módulo Restaurants → CRUD + búsqueda         │
│  ├── Módulo Reservations → lógica de negocio      │
│  ├── JwtAuthGuard    → autenticación              │
│  ├── RolesGuard      → autorización por rol       │
│  └── ValidationPipe  → validación de DTOs         │
└──────────────────────┬───────────────────────────┘
                       │ TypeORM
┌──────────────────────▼───────────────────────────┐
│         BASE DE DATOS  (SQLite local)             │
│                                                   │
│  quickreserve.sqlite                              │
│  ├── users         (id, email, password, role...) │
│  ├── restaurants   (id, name, location, tables..) │
│  └── reservations  (id, status, date, time...)    │
└──────────────────────────────────────────────────┘
```

### Flujo de autenticación
```
[Usuario] → POST /api/auth/login
         ← { access_token: "eyJ..." }

[Angular] → guarda token en localStorage
          → HttpInterceptor añade "Authorization: Bearer eyJ..." a cada petición
          → Guards comprueban el rol antes de activar rutas protegidas
```

### Cálculo de disponibilidad (Req 9)
```
disponibilidad = restaurant.total_tables
               - COUNT(reservations WHERE status='confirmed'
                                      AND restaurant_id=X
                                      AND date=Y
                                      AND time=Z)
```

---

## 8. Endpoints de la API

### Auth (`/api/auth`)

| Método | Ruta | Body | Auth | Descripción |
|---|---|---|---|---|
| POST | `/register` | `{name, email, password, role}` | No | Registro |
| POST | `/login` | `{email, password}` | No | Login → devuelve JWT |

### Restaurants (`/api/restaurants`)

| Método | Ruta | Params | Auth | Descripción |
|---|---|---|---|---|
| GET | `/` | `?search=` | No | Listar/buscar (Req 1) |
| GET | `/:id` | `?date=&time=` | No | Perfil + disponibilidad (Req 2) |
| POST | `/` | — | RESTAURANT | Crear restaurante (Req 5) |
| PUT | `/:id` | — | RESTAURANT | Actualizar perfil (Req 6) |
| GET | `/owner/mine` | — | RESTAURANT | Mis restaurantes |

### Reservations (`/api/reservations`)

| Método | Ruta | Params | Auth | Descripción |
|---|---|---|---|---|
| POST | `/` | — | CLIENT | Crear reserva (Req 3) |
| GET | `/mine` | — | CLIENT | Mis reservas (Req 4) |
| GET | `/restaurant/:id` | `?date=&status=` | RESTAURANT | Reservas del restaurante (Req 7) |
| PATCH | `/:id/status` | `{status}` | CLIENT o RESTAURANT | Cambiar estado (Req 8) |

---

## 9. Base de datos

El fichero `backend/quickreserve.sqlite` se crea automáticamente al arrancar el backend por primera vez.

### Ver los datos en VS Code

1. Instala la extensión **SQLite Viewer** (`qwtel.sqlite-viewer`)
2. Abre el fichero `backend/quickreserve.sqlite` en el explorador
3. Navega por las tablas `users`, `restaurants`, `reservations`

### Tablas

**users**
| Campo | Tipo | Notas |
|---|---|---|
| id | INTEGER PK | Auto-incremental |
| name | TEXT | |
| email | TEXT UNIQUE | |
| password | TEXT | Hash bcrypt — nunca en claro |
| phone | TEXT | Opcional |
| role | TEXT | `CLIENT` o `RESTAURANT` |
| created_at | DATETIME | |

**restaurants**
| Campo | Tipo | Notas |
|---|---|---|
| id | INTEGER PK | |
| name | TEXT | |
| location | TEXT | |
| opening_hours | TEXT | JSON serializado |
| total_tables | INTEGER | Capacidad total |
| owner_id | INTEGER FK | → users.id |
| created_at | DATETIME | |

**reservations**
| Campo | Tipo | Notas |
|---|---|---|
| id | INTEGER PK | Identificador único (Req 3) |
| restaurant_id | INTEGER FK | → restaurants.id |
| client_id | INTEGER FK | → users.id |
| date | TEXT | Formato `YYYY-MM-DD` |
| time | TEXT | Formato `HH:MM` |
| guests | INTEGER | Número de comensales |
| status | TEXT | `pending` / `confirmed` / `cancelled` |
| status_changed_at | DATETIME | Fecha del último cambio de estado |
| created_at | DATETIME | |

---

## 10. Herramientas de desarrollo

### Extensiones VS Code recomendadas

| Extensión | ID | Para qué |
|---|---|---|
| SQLite Viewer | `qwtel.sqlite-viewer` | Ver la BD SQLite directamente |
| Thunder Client | `rangav.vscode-thunder-client` | Probar la API sin salir de VS Code |
| ESLint | `dbaeumer.vscode-eslint` | Linting TypeScript |
| Prettier | `esbenp.prettier-vscode` | Formato de código |

Ver la guía detallada de uso en [guia-extensiones.md](./guia-extensiones.md).

### Scripts disponibles

**Backend** (`cd backend`):
```powershell
npm run start:dev   # Desarrollo con hot-reload
npm run start       # Producción
npm run build       # Compilar a /dist
```

**Frontend** (`cd frontend`):
```powershell
ng serve            # Desarrollo (puerto 4200)
ng serve --open     # Desarrollo + abre navegador
ng build            # Build de producción
ng build --watch    # Build con hot-reload
```

**Raíz del proyecto**:
```powershell
# Ejecutar tests del API
powershell -ExecutionPolicy Bypass -File test-api.ps1
```

---

## 11. Solución de problemas comunes

### El backend no arranca: "Cannot find module"
```powershell
cd backend
npm install
npm run start:dev
```

### El frontend no conecta con el backend: errores CORS o de red
- Verifica que el backend está corriendo en el puerto `3000`
- El CORS está configurado para `http://localhost:4200` exactamente

### "nest no se reconoce como comando"
Usa `npx nest` en lugar de `nest` directamente, o reinstala:
```powershell
npm install -g @nestjs/cli
# Reinicia el terminal después
```

### La base de datos no existe
Arranca el backend al menos una vez — TypeORM la crea automáticamente con `synchronize: true`.

### Error 401 Unauthorized al llamar a la API
El JWT ha expirado (duración: 24h) o no está en localStorage. Haz logout y vuelve a hacer login.

### Error 403 Forbidden
Estás intentando acceder a un endpoint con el rol incorrecto (por ejemplo, crear reserva con cuenta tipo RESTAURANT).

### Datos de prueba ya existentes
Si quieres resetear la base de datos:
```powershell
Remove-Item C:\ProyectosRepositorio\quickreserve\backend\quickreserve.sqlite
# Reinicia el backend — crea la BD vacía de nuevo
```

---

## Requisitos funcionales implementados

| # | Requisito | Estado |
|---|---|---|
| 1 | Búsqueda de restaurantes | ✅ |
| 2 | Visualización de información del restaurante + disponibilidad | ✅ |
| 3 | Creación de reservas | ✅ |
| 4 | Confirmación de reservas para clientes (in-app) | ✅ |
| 5 | Registro de restaurantes | ✅ |
| 6 | Configuración del restaurante | ✅ |
| 7 | Visualización de reservas para restaurantes (con filtros) | ✅ |
| 8 | Gestión de reservas (aceptar/cancelar) | ✅ |
| 9 | Validación de disponibilidad (anti-sobrerreserva) | ✅ |
| 10 | Persistencia de datos (SQLite) | ✅ |

Ver especificación completa en [requirements.md](./requirements.md).
