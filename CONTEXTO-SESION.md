# Contexto de sesión — QuickReserve

> Pega este archivo al inicio de una nueva conversación con GitHub Copilot
> para retomar exactamente donde lo dejamos.

---

## Prompt para pegar en el chat nuevo

```
Tenemos un proyecto llamado QuickReserve (sistema de reservas de restaurantes)
en C:\ProyectosRepositorio\quickreserve — ya está 100% terminado e implementado.

Lee el archivo CONTEXTO-SESION.md en la raíz del proyecto para conocer
el estado completo. Quiero continuar desde donde lo dejamos.
```

---

## Estado del proyecto — 100% completado

### Qué es
App web fullstack de reservas de restaurantes con 10 requisitos funcionales implementados.

### Stack
- **Backend:** NestJS 11 + TypeScript + TypeORM + SQLite — puerto **3000**
- **Frontend:** Angular 21 + Angular Material + Signals — puerto **4200**
- **Auth:** JWT (24h) + bcrypt (rounds 10)
- **BD:** SQLite — fichero `backend/quickreserve.sqlite`

### Rutas del proyecto
```
C:\ProyectosRepositorio\quickreserve\
├── backend/          ← NestJS API
├── frontend/         ← Angular SPA
├── .github/copilot-instructions.md
├── .kiro/steering/   ← contexto para Kiro IDE
├── .kiro/specs/quickreserve/  ← requirements.md, design.md, tasks.md
├── requirements.md   ← 10 requisitos funcionales (fuente de verdad)
├── ARRANCAR.md       ← cómo arrancar el proyecto paso a paso
├── TECNICO.md        ← documentación técnica para devs legacy
├── verificacion.md   ← matriz de trazabilidad 10/10 requisitos
├── guia-extensiones.md
├── guia-kiro.md
├── test-api.ps1      ← script que prueba los 11 endpoints (11/11 pasan)
└── plan.md           ← plan original del proyecto
```

---

## Cómo arrancar mañana

### Terminal 1 — Backend
```powershell
cd C:\ProyectosRepositorio\quickreserve\backend
npm run start:dev
# Espera a ver: "Application is running on: http://localhost:3000"
```

### Terminal 2 — Frontend
```powershell
cd C:\ProyectosRepositorio\quickreserve\frontend
ng serve --open
# Espera a ver: "Compiled successfully"
# El navegador se abre solo en http://localhost:4200
```

### Verificar que todo funciona
```powershell
cd C:\ProyectosRepositorio\quickreserve
.\test-api.ps1
# Tiene que decir "Todos los tests pasaron OK" (11/11)
```

---

## Cuentas de prueba en la BD

| Rol | Email | Contraseña |
|-----|-------|------------|
| Restaurante | mario@restaurant.com | secret123 |
| Cliente | ana@client.com | secret123 |

Restaurante creado: "La Trattoria", Calle Mayor 10 Madrid, 10 mesas.

---

## Fases completadas

| Fase | Descripción | Estado |
|------|-------------|--------|
| Fase 0 | Entorno (Node, Angular CLI, NestJS CLI, git init) | ✅ |
| Fase 1 | Backend NestJS — auth, restaurantes, reservas | ✅ 11/11 tests |
| Fase 2 | Frontend Angular — 7 componentes, routing, guards, interceptor | ✅ :4200 |
| Fase 3 | Kiro integration — steering files + specs completos + guia-kiro.md | ✅ |
| Fase 4 | Verificación — matriz trazabilidad 10/10 requisitos + persistencia SQLite | ✅ |

---

## Pendiente / posibles continuaciones

- **Git remoto:** solo hay `git init` local. Nunca se hizo commit ni push a GitHub.
- **Kiro IDE:** los archivos `.kiro/` están listos pero Kiro no se ha instalado ni demostrado en vivo.
- **Producción:** sin variables de entorno, sin build de producción, SQLite (no PostgreSQL).
- **Tests unitarios:** no hay, solo el script de integración `test-api.ps1`.

---

## Detalles técnicos clave

### Backend — archivos importantes
- `backend/src/main.ts` — CORS origen `http://localhost:4200`, ValidationPipe global
- `backend/src/app.module.ts` — TypeORM SQLite, synchronize:true
- `backend/src/auth/jwt.strategy.ts` — JWT_SECRET = 'quickreserve-secret-key-change-in-production'
- `backend/src/reservations/reservations.service.ts` — lógica de disponibilidad (REQ-09)
- `backend/src/common/roles.guard.ts` — control de acceso por rol

### Frontend — archivos importantes
- `frontend/src/app/app.routes.ts` — todas las rutas lazy-loaded
- `frontend/src/app/app.config.ts` — provideHttpClient + authInterceptor + animations
- `frontend/src/app/core/services/auth.service.ts` — Signals + localStorage
- `frontend/src/app/core/interceptors/auth.interceptor.ts` — añade JWT a todas las peticiones
- `frontend/src/app/core/guards/auth.guard.ts` — authGuard, clientGuard, restaurantGuard, guestGuard

### Endpoints API (resumen)
```
POST   /api/auth/register
POST   /api/auth/login
GET    /api/restaurants              (público, ?search=)
GET    /api/restaurants/:id          (público, ?date=&time=)
POST   /api/restaurants              (JWT, RESTAURANT)
PUT    /api/restaurants/:id          (JWT, RESTAURANT)
GET    /api/restaurants/owner/mine   (JWT, RESTAURANT)
POST   /api/reservations             (JWT, CLIENT)
GET    /api/reservations/mine        (JWT, CLIENT)
GET    /api/reservations/restaurant/:id  (JWT, RESTAURANT)
PATCH  /api/reservations/:id/status  (JWT, CLIENT|RESTAURANT)
```
