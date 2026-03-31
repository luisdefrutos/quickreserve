# Instrucciones para GitHub Copilot — QuickReserve

## Descripción del proyecto
QuickReserve es un sistema de reservas de restaurantes con dos roles de usuario:
**CLIENT** (realiza reservas) y **RESTAURANT** (gestiona perfil y reservas recibidas).

## Fuente de verdad
El archivo `requirements.md` en la raíz del workspace define:
- 10 requisitos funcionales con criterios de aceptación detallados
- 3 actores: Cliente, Restaurante, Sistema
- Glosario de términos del dominio
- Requisitos no funcionales (rendimiento, disponibilidad)

**Siempre que generes código, verifica que cumple los criterios de aceptación del requisito correspondiente.**

## Stack tecnológico
- **Frontend**: Angular 17+ con Angular Material, TypeScript, standalone components
- **Backend**: NestJS 11+ con TypeScript
- **Base de datos**: SQLite con TypeORM
- **Auth**: JWT (access token) + bcrypt para contraseñas
- **Comunicación**: REST API con JSON

## Arquitectura del proyecto
```
quickreserve/
├── frontend/   (Angular)
└── backend/    (NestJS)
```

## Roles y permisos
- `CLIENT`: puede buscar restaurantes, ver perfiles, crear reservas, ver sus reservas, cancelar sus reservas
- `RESTAURANT`: puede gestionar su propio perfil, ver todas las reservas de su restaurante, aceptar y cancelar reservas

## Entidades principales
- **User**: id, name, email, password (bcrypt), phone, role ('CLIENT'|'RESTAURANT'), created_at
- **Restaurant**: id, name, location, opening_hours (JSON), total_tables, owner_id (FK User)
- **Reservation**: id, restaurant_id, client_id, date, time, guests, status ('pending'|'confirmed'|'cancelled'), status_changed_at, created_at

## Regla clave de disponibilidad (Req 9)
```
disponibilidad = restaurant.total_tables - COUNT(reservas WHERE status='confirmed' AND date=X AND time=Y)
```
Si disponibilidad <= 0, rechazar la nueva reserva con mensaje de error.

## Convenciones de código
- Usar los nombres exactos del glosario: `Reserva`, `Perfil_Restaurante`, `Confirmación_Reserva`
- Los endpoints del backend siguen el patrón REST: `/api/auth`, `/api/restaurants`, `/api/reservations`
- Los guards de NestJS: `JwtAuthGuard` para autenticación, `RolesGuard` para autorización
- En Angular: guards de rutas para CLIENT y RESTAURANT con redirección a `/login` si no autenticado

## Decisiones de diseño tomadas
- Auth de clientes: registro obligatorio (email + password)
- Cancelación: cualquiera puede cancelar (cliente o restaurante), sin restricciones de tiempo
- Notificaciones: solo in-app, sin email real
- Scope: los 10 requisitos funcionales completos
