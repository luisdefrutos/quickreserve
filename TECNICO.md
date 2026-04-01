# QuickReserve — Documentación Técnica

> Para el equipo de desarrollo. Se asume experiencia con Java/PHP/.NET/SQL clásico
> pero poca o ninguna con Node.js, TypeScript, Angular o NestJS.

---

## 1. Visión general de la arquitectura

QuickReserve es una aplicación web de dos capas separadas que se comunican por HTTP:

```
┌─────────────────────────────┐        HTTP REST + JSON        ┌─────────────────────────────┐
│        FRONTEND             │ ◄──────────────────────────►   │        BACKEND              │
│   Angular  (puerto 4200)    │     Bearer Token (JWT)         │   NestJS   (puerto 3000)    │
│   Se ejecuta en el          │                                │   Se ejecuta en Node.js     │
│   navegador del usuario     │                                │   en el servidor            │
└─────────────────────────────┘                                └──────────────┬──────────────┘
                                                                              │ TypeORM
                                                                              ▼
                                                               ┌─────────────────────────────┐
                                                               │   SQLite                    │
                                                               │   quickreserve.sqlite       │
                                                               │   (fichero en disco)        │
                                                               └─────────────────────────────┘
```

**Si vienes de Java EE / Spring:** NestJS es el equivalente a Spring Boot. Angular es el equivalente a JSF o Thymeleaf pero corriendo en el navegador, no en el servidor.

**Si vienes de PHP + MySQL:** NestJS hace el rol del PHP que procesa en servidor + accede a BD. Angular hace el rol de las páginas PHP que ve el usuario, pero en JavaScript en el navegador.

**Si vienes de .NET (WebForms / MVC):** NestJS ≈ ASP.NET Core API. Angular ≈ Razor Pages pero SPA (Single Page Application — una sola página HTML que se actualiza sin recargar).

---

## 2. Tecnologías usadas y por qué

### Node.js
Motor de JavaScript que ejecuta código JS/TS fuera del navegador, en el servidor.
- Versión requerida: 20 o superior
- Equivalente a: JVM para Java, CLR para .NET, intérprete PHP

### TypeScript
JavaScript con tipos estáticos. Se compila a JavaScript antes de ejecutarse.
- Si vienes de Java/C#: los tipos, interfaces y clases te resultarán familiares
- `string`, `number`, `boolean` en vez de `String`, `int`, `bool`
- No hay tipos primitivos ni boxed types — todo es `string`, no `String`

### NestJS (backend)
Framework para construir APIs REST en Node.js. Usa decoradores igual que Spring o .NET.

```typescript
// Esto en NestJS...
@Controller('restaurants')
export class RestaurantsController {
  @Get()
  findAll() { ... }
}

// ...equivale a esto en Spring:
@RestController
@RequestMapping("/restaurants")
public class RestaurantsController {
  @GetMapping
  public List<Restaurant> findAll() { ... }
}
```

### Angular (frontend)
Framework de componentes que se ejecuta en el navegador.
- Cada pantalla es un "componente" (una clase TypeScript + una plantilla HTML + estilos CSS)
- El navegador descarga el código una vez y navega entre pantallas sin recargar la página
- Equivalente conceptual: React, Vue — pero con más estructura y convenciones fijadas

### TypeORM
ORM (Object-Relational Mapper) para TypeScript/Node.js.

```typescript
// Esto en TypeORM...
@Entity()
export class Restaurant {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;
}

// ...equivale a esto en Hibernate/JPA:
@Entity
public class Restaurant {
  @Id @GeneratedValue
  private Long id;

  @Column
  private String name;
}
```

### SQLite
Base de datos relacional que se guarda en un único fichero en disco (`quickreserve.sqlite`).
- No necesita servidor de BD separado
- Perfecta para desarrollo y demos
- Para producción real se reemplazaría por PostgreSQL o MySQL cambiando 3 líneas de configuración

### JWT (JSON Web Token)
Sistema de autenticación sin sesiones en servidor.

**Flujo clásico con sesiones (lo que conoces):**
```
Usuario hace login → servidor crea sesión en memoria → devuelve cookie con ID de sesión
En cada petición: servidor busca la sesión en memoria por el ID de la cookie
```

**Flujo con JWT (lo que usa QuickReserve):**
```
Usuario hace login → servidor firma un token con una clave secreta → devuelve el token
En cada petición: cliente envía el token → servidor verifica la firma matemáticamente
(el servidor no guarda nada en memoria — el token se autocontiene)
```

El token contiene: `{ id: 1, email: "mario@restaurant.com", role: "RESTAURANT" }` firmado.
Si alguien manipula esos datos, la firma falla y el servidor rechaza la petición.

---

## 3. Estructura de carpetas explicada

```
quickreserve/                         ← raíz del monorepo (todo el proyecto aquí)
│
├── backend/                          ← servidor API (Node.js + NestJS)
│   ├── src/
│   │   ├── main.ts                   ← punto de entrada — equivale al main() de Java
│   │   ├── app.module.ts             ← módulo raíz — equivale al applicationContext de Spring
│   │   │
│   │   ├── entities/                 ← clases que mapean tablas de la BD (como entidades JPA)
│   │   │   ├── user.entity.ts
│   │   │   ├── restaurant.entity.ts
│   │   │   └── reservation.entity.ts
│   │   │
│   │   ├── auth/                     ← módulo de autenticación
│   │   │   ├── auth.module.ts        ← declara y conecta las piezas del módulo
│   │   │   ├── auth.controller.ts    ← rutas HTTP: POST /api/auth/register y /login
│   │   │   ├── auth.service.ts       ← lógica de negocio: bcrypt, JWT
│   │   │   ├── jwt.strategy.ts       ← valida el token en cada petición autenticada
│   │   │   └── dto/                  ← Data Transfer Objects (validación de JSON entrante)
│   │   │       ├── register.dto.ts
│   │   │       └── login.dto.ts
│   │   │
│   │   ├── restaurants/              ← módulo de restaurantes (CRUD + búsqueda)
│   │   │   ├── restaurants.module.ts
│   │   │   ├── restaurants.controller.ts
│   │   │   ├── restaurants.service.ts
│   │   │   └── dto/
│   │   │       ├── create-restaurant.dto.ts
│   │   │       └── update-restaurant.dto.ts
│   │   │
│   │   ├── reservations/             ← módulo de reservas
│   │   │   ├── reservations.module.ts
│   │   │   ├── reservations.controller.ts
│   │   │   ├── reservations.service.ts
│   │   │   └── dto/
│   │   │       └── create-reservation.dto.ts
│   │   │
│   │   └── common/                   ← utilidades compartidas entre módulos
│   │       ├── roles.guard.ts        ← interceptor que comprueba el rol del usuario
│   │       └── roles.decorator.ts    ← anotación @Roles(UserRole.CLIENT)
│   │
│   ├── quickreserve.sqlite           ← fichero de base de datos (se crea solo al arrancar)
│   ├── package.json                  ← equivale al pom.xml o .csproj — lista dependencias
│   └── tsconfig.json                 ← configuración del compilador TypeScript
│
├── frontend/                         ← aplicación web (Angular, corre en el navegador)
│   └── src/app/
│       ├── core/                     ← servicios y utilidades usadas en toda la app
│       │   ├── models/models.ts      ← interfaces TypeScript (User, Restaurant, Reservation)
│       │   ├── services/             ← clases que llaman al backend vía HTTP
│       │   │   ├── auth.service.ts
│       │   │   ├── restaurant.service.ts
│       │   │   ├── reservation.service.ts
│       │   │   └── notification.service.ts
│       │   ├── interceptors/
│       │   │   └── auth.interceptor.ts   ← añade el JWT a todas las peticiones HTTP
│       │   └── guards/
│       │       └── auth.guard.ts         ← protege rutas que requieren login
│       │
│       ├── auth/                     ← pantallas de login y registro
│       ├── restaurants/              ← pantallas de lista y detalle de restaurante
│       ├── reservations/             ← pantallas de crear reserva y mis reservas
│       └── dashboard/                ← panel del restaurante (gestión y reservas recibidas)
│
├── ARRANCAR.md                       ← cómo arrancar el proyecto (para novatos)
├── TECNICO.md                        ← este fichero
├── README.md                         ← documentación general del proyecto
├── requirements.md                   ← los 10 requisitos funcionales (fuente de verdad)
├── verificacion.md                   ← matriz de trazabilidad y resultados de tests
└── test-api.ps1                      ← script PowerShell que prueba los 11 endpoints
```

---

## 4. Base de datos — Esquema de tablas

El esquema lo crea TypeORM automáticamente al arrancar (`synchronize: true`).
No hay scripts SQL — el ORM genera las tablas a partir de las clases.

### Tabla `user`

| Columna | Tipo SQL | Obligatorio | Notas |
|---------|----------|-------------|-------|
| id | INTEGER | PK, autoincrement | |
| name | TEXT | ✅ | Nombre completo |
| email | TEXT | ✅ | Único en toda la tabla |
| password | TEXT | ✅ | Hash bcrypt, nunca en claro |
| phone | TEXT | ❌ | Opcional |
| role | TEXT | ✅ | Sólo `'CLIENT'` o `'RESTAURANT'` |
| created_at | DATETIME | ✅ | Se rellena automáticamente |

### Tabla `restaurant`

| Columna | Tipo SQL | Obligatorio | Notas |
|---------|----------|-------------|-------|
| id | INTEGER | PK, autoincrement | |
| name | TEXT | ✅ | |
| location | TEXT | ✅ | Dirección |
| opening_hours | TEXT | ❌ | JSON serializado: `{"lunes":"12:00-23:00",...}` |
| total_tables | INTEGER | ✅ | Capacidad total del restaurante |
| owner_id | INTEGER | ✅ | FK → user.id |
| created_at | DATETIME | ✅ | Automático |

### Tabla `reservation`

| Columna | Tipo SQL | Obligatorio | Notas |
|---------|----------|-------------|-------|
| id | INTEGER | PK, autoincrement | |
| restaurant_id | INTEGER | ✅ | FK → restaurant.id |
| client_id | INTEGER | ✅ | FK → user.id |
| date | TEXT | ✅ | Formato: `YYYY-MM-DD` |
| time | TEXT | ✅ | Formato: `HH:MM` |
| guests | INTEGER | ✅ | Número de comensales |
| status | TEXT | ✅ | `'pending'` / `'confirmed'` / `'cancelled'` |
| status_changed_at | DATETIME | ❌ | Se actualiza en cada cambio de estado |
| created_at | DATETIME | ✅ | Automático |

### Relaciones

```
user (1) ──────────── (N) restaurant       [un usuario RESTAURANT puede tener N restaurantes]
user (1) ──────────── (N) reservation       [un usuario CLIENT puede tener N reservas]
restaurant (1) ─────── (N) reservation      [un restaurante puede tener N reservas]
```

---

## 5. API REST — Referencia de endpoints

El backend escucha en `http://localhost:3000`. Todos los endpoints empiezan por `/api`.

### Autenticación

| Método | Ruta | Auth | Body (JSON) | Respuesta |
|--------|------|------|-------------|-----------|
| POST | /api/auth/register | No | `{name, email, password, role, phone?}` | `{id, name, email, role}` |
| POST | /api/auth/login | No | `{email, password}` | `{access_token, user}` |

**Roles válidos para registro:** `"CLIENT"` o `"RESTAURANT"`

**Ejemplo de login:**
```json
POST /api/auth/login
Body: { "email": "mario@restaurant.com", "password": "secret123" }

Respuesta:
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": { "id": 1, "name": "Mario", "email": "mario@restaurant.com", "role": "RESTAURANT" }
}
```

El `access_token` hay que enviarlo en todas las peticiones autenticadas:
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

### Restaurantes

| Método | Ruta | Auth | Rol | Descripción |
|--------|------|------|-----|-------------|
| GET | /api/restaurants | No | — | Lista todos. Opcional: `?search=texto` |
| GET | /api/restaurants/:id | No | — | Perfil. Opcional: `?date=YYYY-MM-DD&time=HH:MM` |
| POST | /api/restaurants | JWT | RESTAURANT | Crear restaurante |
| PUT | /api/restaurants/:id | JWT | RESTAURANT | Actualizar (solo el dueño) |
| GET | /api/restaurants/owner/mine | JWT | RESTAURANT | Mis restaurantes |

**Ejemplo GET con disponibilidad:**
```
GET /api/restaurants/1?date=2026-04-15&time=20:00

Respuesta:
{
  "id": 1,
  "name": "La Trattoria",
  "location": "Calle Mayor 10, Madrid",
  "total_tables": 10,
  "availability": 9,    ← mesas disponibles en esa fecha y hora
  "opening_hours": { "lunes": "12:00-23:00", ... }
}
```

---

### Reservas

| Método | Ruta | Auth | Rol | Descripción |
|--------|------|------|-----|-------------|
| POST | /api/reservations | JWT | CLIENT | Crear reserva |
| GET | /api/reservations/mine | JWT | CLIENT | Mis reservas |
| GET | /api/reservations/restaurant/:id | JWT | RESTAURANT | Reservas de mi restaurante |
| PATCH | /api/reservations/:id/status | JWT | CLIENT o RESTAURANT | Cambiar estado |

**Ejemplo PATCH cambiar estado:**
```json
PATCH /api/reservations/5/status
Body: { "status": "confirmed" }

→ El restaurante acepta la reserva
→ La disponibilidad del restaurante baja en 1 automáticamente
```

**Transiciones de estado permitidas:**

| Actor | Desde | Hacia | Permitido |
|-------|-------|-------|-----------|
| RESTAURANT | pending | confirmed | ✅ |
| RESTAURANT | pending | cancelled | ✅ |
| RESTAURANT | confirmed | cancelled | ✅ |
| CLIENT | pending | cancelled | ✅ |
| CLIENT | confirmed | cancelled | ✅ |
| Cualquiera | cancelled | cualquiera | ❌ (error 400) |

---

## 6. Lógica de disponibilidad (el algoritmo clave)

La disponibilidad de mesas se calcula en tiempo real, nunca se almacena en BD.

```
disponibilidad = total_tables - COUNT(reservas WHERE restaurant_id = X
                                                AND date = Y
                                                AND time = Z
                                                AND status = 'confirmed')
```

Si `disponibilidad <= 0` cuando alguien intenta crear o confirmar una reserva → el servidor devuelve error `400 Bad Request` con mensaje `"No hay mesas disponibles para ese horario"`.

**¿Por qué no guardamos la disponibilidad en la BD?**
Porque calcularla en tiempo real evita inconsistencias. Si guardáramos un contador, habría que actualizarlo en cada creación, confirmación y cancelación de reserva — y si dos usuarios hacen algo al mismo tiempo, el contador puede quedar mal (race condition). Calcularlo con un COUNT siempre es consistente.

---

## 7. Autenticación paso a paso

### Cómo funciona la seguridad en el backend

```
1. Cliente envía:   POST /api/auth/login { email, password }

2. auth.service.ts:
   - Busca al usuario en BD por email
   - Compara el password con bcrypt.compare(password, user.password)
   - Si coincide, genera un token firmado con la clave secreta

3. Token generado contiene (se puede leer en jwt.io):
   {
     "sub": 1,               ← id del usuario
     "email": "mario@...",
     "role": "RESTAURANT",
     "iat": 1743456000,      ← timestamp de emisión
     "exp": 1743542400       ← timestamp de expiración (24h después)
   }

4. En peticiones posteriores:
   - El cliente envía: Authorization: Bearer <token>
   - jwt.strategy.ts valida la firma y extrae los datos del token
   - El usuario queda disponible en req.user en el controlador

5. RolesGuard comprueba:
   - ¿El endpoint tiene @Roles(UserRole.CLIENT)?
   - ¿El usuario en req.user tiene role === 'CLIENT'?
   - Si no coincide → devuelve 403 Forbidden
```

### ¿Dónde está la clave secreta del JWT?

En `backend/src/auth/jwt.strategy.ts`:
```typescript
export const JWT_SECRET = 'quickreserve-secret-key-change-in-production';
```

⚠️ **En producción esto DEBE ir en una variable de entorno**, nunca en código fuente.

---

## 8. Cómo fluye una petición de principio a fin

Ejemplo: el cliente Ana crea una reserva.

```
NAVEGADOR (Angular)
  │
  │  1. Ana rellena el formulario y pulsa "Confirmar reserva"
  │
  ▼
reservation.service.ts (Angular)
  │
  │  2. Llama a HttpClient.post('/api/reservations', { restaurant_id:1, date:'2026-04-15', ... })
  │     auth.interceptor.ts añade automáticamente: Authorization: Bearer <token de Ana>
  │
  ▼  ──── HTTP POST http://localhost:3000/api/reservations ────►
                                                                 │
                                                      NestJS recibe la petición
                                                                 │
                                                      JwtAuthGuard valida el token
                                                      (decodifica, comprueba firma y expiración)
                                                                 │
                                                      RolesGuard verifica que role === 'CLIENT'
                                                                 │
                                                      ReservationsController.create()
                                                      recibe el body ya validado (CreateReservationDto)
                                                                 │
                                                      ReservationsService.create()
                                                        ┌─────────────────────────────────┐
                                                        │ 1. Cuenta reservas confirmadas  │
                                                        │    en restaurant_id=1,          │
                                                        │    date=2026-04-15, time=20:00  │
                                                        │ 2. Si count >= total_tables     │
                                                        │    → lanza error 400            │
                                                        │ 3. Si hay hueco:                │
                                                        │    → crea la reserva en SQLite  │
                                                        │    → status = 'pending'         │
                                                        └─────────────────────────────────┘
                                                                 │
  ◄──── HTTP 201 Created { id: 5, status: 'pending', ... } ─────┘
  │
  ▼
reservation.service.ts (Angular)
  │
  │  3. Recibe la respuesta
  │
  ▼
reservation-form.component.ts (Angular)
  │
  │  4. Llama a notificationService.success('Reserva creada correctamente')
  │     Redirige a /my-reservations
  │
  ▼
PANTALLA — el usuario ve sus reservas con la nueva en estado "Pendiente"
```

---

## 9. Módulos de Angular — Cómo está organizado el frontend

Angular ya no usa NgModules (sistema antiguo). Usa **componentes standalone**: cada componente se autodeclara y declara sus propias dependencias.

**Componente standalone equivale a un módulo clásico que contiene un solo componente.**

```typescript
@Component({
  selector: 'app-restaurant-list',
  standalone: true,                          // ← no necesita NgModule
  imports: [CommonModule, MatCardModule],    // ← declara sus dependencias aquí mismo
  template: `...`
})
export class RestaurantListComponent { }
```

### Servicios (equivalente a @Service de Spring)

Los servicios en Angular son clases con `@Injectable()` que se pueden inyectar en componentes.
La inyección de dependencias funciona igual que en Spring o .NET:

```typescript
// Spring:
@Service
public class AuthService {
  @Autowired private UserRepository userRepo;
}

// Angular:
@Injectable({ providedIn: 'root' })
export class AuthService {
  constructor(private http: HttpClient) { }
}
```

### Signals — El sistema de estado reactivo

En vez de variables normales, usamos `signal()` para que Angular sepa cuándo actualizar la pantalla automáticamente:

```typescript
// Variable normal — Angular no sabe cuándo cambió:
users: User[] = [];

// Signal — Angular actualiza la pantalla sola cuando cambia:
users = signal<User[]>([]);

// Para leer el valor en TypeScript:
const lista = this.users();      // se "llama" como una función

// Para actualizar:
this.users.set([...nuevaLista]);

// En la plantilla HTML — igual que una variable normal:
@for (user of users(); track user.id) { ... }
```

---

## 10. Variables de entorno y configuración

### Backend (`backend/src/`)

| Configuración | Archivo | Valor actual | En producción |
|---------------|---------|--------------|---------------|
| Puerto API | `main.ts` | `3000` | Variable de entorno `PORT` |
| JWT Secret | `jwt.strategy.ts` | `'quickreserve-secret-key-...'` | Variable `JWT_SECRET` |
| JWT Expiración | `auth.module.ts` | `'24h'` | Variable `JWT_EXPIRES_IN` |
| BD — tipo | `app.module.ts` | `'sqlite'` | `'postgres'` para PostgreSQL |
| BD — fichero | `app.module.ts` | `'quickreserve.sqlite'` | URL de conexión PostgreSQL |
| BD — sincronizar | `app.module.ts` | `true` (auto-crea tablas) | `false` (usar migraciones) |
| CORS origen | `main.ts` | `'http://localhost:4200'` | URL del frontend en producción |

### Frontend (`frontend/src/`)

La URL del backend está en cada servicio como `http://localhost:3000/api`.
Para producción, se externaliza en `src/environments/environment.prod.ts`.

---

## 11. Cómo añadir un nuevo endpoint (guía práctica)

Ejemplo: añadir `GET /api/users/profile` para que el usuario vea sus datos.

**Paso 1 — Añadir el método al servicio** (`users.service.ts`):
```typescript
async getProfile(userId: number): Promise<User> {
  return this.userRepository.findOneBy({ id: userId });
}
```

**Paso 2 — Añadir la ruta al controlador** (`users.controller.ts`):
```typescript
@Get('profile')
@UseGuards(JwtAuthGuard)
getProfile(@Request() req) {
  return this.usersService.getProfile(req.user.id);
}
```

**Paso 3 — Verificar** con Thunder Client o el script de pruebas:
```
GET http://localhost:3000/api/users/profile
Authorization: Bearer <token>
```

No hace falta reiniciar el servidor — con `npm run start:dev` el servidor se reinicia solo al detectar cambios en los ficheros (hot reload).

---

## 12. Comandos útiles de referencia rápida

### Backend
```powershell
# Arrancar en modo desarrollo (hot reload)
npm run start:dev

# Compilar TypeScript a JavaScript (sin arrancar)
npm run build

# Ejecutar versión compilada (como en producción)
npm run start:prod

# Ver los logs de TypeORM (qué SQL genera)
# En app.module.ts: cambia logging: false a logging: true
```

### Frontend
```powershell
# Arrancar con recarga automática
ng serve

# Arrancar y abrir el navegador
ng serve --open

# Compilar para producción (genera carpeta dist/)
ng build --configuration production

# Generar un componente nuevo
ng generate component nombre-del-componente

# Ver posibles errores de TypeScript
ng build
```

### Base de datos
```powershell
# Ver el contenido de la BD con SQLite Viewer
# En VS Code: clic derecho en quickreserve.sqlite → Open with SQLite Viewer

# Borrar la BD y empezar desde cero
Remove-Item C:\ProyectosRepositorio\quickreserve\backend\quickreserve.sqlite
# Al reiniciar el backend, TypeORM recrea las tablas automáticamente
```

### Tests
```powershell
# Ejecutar los 11 tests automatizados del API
cd C:\ProyectosRepositorio\quickreserve
.\test-api.ps1
```

---

## 13. Trabajo en equipo con agentes de IA (Copilot / Kiro)

### El problema

El agente de IA trabaja sobre los archivos que tiene en disco en ese momento.
**No tiene conciencia de Git, ni de lo que otros desarrolladores o agentes están haciendo en paralelo.**

Si dos personas usan el agente sobre la misma rama al mismo tiempo y ambas tocan el mismo archivo, el resultado es un conflicto de merge garantizado — igual que sin agente, pero más frecuente porque el agente tiende a modificar más archivos de los estrictamente necesarios.

### La solución: el desarrollador gestiona las ramas, el agente trabaja dentro de ellas

El agente no reemplaza el flujo de Git — trabaja dentro de él. El desarrollador es responsable de:

```
1. Crear la rama ANTES de pedirle nada al agente
   git checkout -b feature/notificaciones-email

2. Decirle al agente exactamente qué tarea implementar
   "Implementa REQ-11 del spec. Solo toca el módulo de reservas."

3. Revisar los cambios antes de hacer commit
   git diff

4. Hacer commit y abrir Pull Request
   git add .
   git commit -m "feat: REQ-11 email de confirmación"
   git push origin feature/notificaciones-email

5. Otro desarrollador revisa el PR antes de mergear a master
```

### Cómo repartir el trabajo entre varios desarrolladores con agente

La forma más segura es repartir las tareas del archivo `tasks.md` de Kiro, una tarea por rama:

| Desarrollador | Rama | Tarea del spec |
|---|---|---|
| Dev A | `feature/email-confirmacion` | Tarea 1.x — módulo de email |
| Dev B | `feature/busqueda-avanzada` | Tarea 1.x — filtros de búsqueda |
| Dev C | `feature/panel-admin` | Tarea 2.x — componente dashboard |

Como cada tarea del spec está acotada a archivos concretos, los conflictos se minimizan.

### Reglas prácticas

| Regla | Por qué |
|---|---|
| Cada dev trabaja en su propia rama | Evita conflictos en disco entre agentes |
| El agente nunca hace `git push` por sí solo | El humano revisa siempre antes |
| Revisar `git diff` antes de cada commit | El agente puede tocar más archivos de los esperados |
| Una tarea del spec = un PR | Commits pequeños, fáciles de revisar y revertir |
| Hacer `git pull` antes de pedirle algo al agente | El agente trabaja sobre código actualizado |

### Con Kiro específicamente

Kiro tiene ventaja aquí: como trabaja desde `tasks.md`, cada tarea referencia archivos concretos.
Si el equipo se asigna tareas distintas del spec, es muy difícil que dos agentes toquen el mismo archivo.

```
# Flujo recomendado con Kiro en equipo:
1. Tech lead actualiza tasks.md asignando cada tarea a un dev
2. Cada dev abre Kiro en su rama y le pide ejecutar "su" tarea
3. Kiro genera el código acotado al spec de esa tarea
4. Dev revisa, commitea y abre PR
5. Tech lead mergea a master y actualiza tasks.md marcando la tarea como completada
```
