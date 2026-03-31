# Guía de uso: SQLite Viewer y Thunder Client

> Asegúrate de que el servidor backend está corriendo antes de usar Thunder Client:
> ```
> cd C:\ProyectosRepositorio\quickreserve\backend
> npm run start:dev
> ```
> API disponible en: **http://localhost:3000**

---

## 1. SQLite Viewer

### Cómo abrir la base de datos
1. En VS Code, abre el explorador de ficheros (icono de carpeta en la barra lateral)
2. Navega a `quickreserve/backend/`
3. Haz clic en el fichero **`quickreserve.sqlite`**
4. Se abre automáticamente una vista de tablas

### Qué verás
La base de datos tiene 3 tablas. Haz clic en cada pestaña para verlas:

| Tabla | Contenido |
|---|---|
| `users` | Usuarios registrados (clientes y restaurantes). El campo `password` es un hash bcrypt — nunca se guarda en claro |
| `restaurants` | Restaurantes dados de alta. El campo `opening_hours` es JSON serializado como texto |
| `reservations` | Todas las reservas con su estado (`pending`, `confirmed`, `cancelled`) |

### Acciones disponibles
- **Filtrar**: escribe en el buscador de la parte superior de cada tabla
- **Ordenar**: haz clic en el encabezado de cualquier columna
- **Refrescar**: la vista se actualiza automáticamente al hacer operaciones desde Thunder Client
- **Solo lectura**: no puedes editar datos directamente desde aquí

### Prueba rápida
Después de ejecutar las peticiones de Thunder Client de esta guía, vuelve al fichero `.sqlite` y verifica que aparecen los registros creados en las tablas `users`, `restaurants` y `reservations`.

---

## 2. Thunder Client

### Cómo abrir Thunder Client
- Haz clic en el icono del **rayo ⚡** en la barra lateral izquierda de VS Code
- O pulsa `Ctrl+Shift+P` y escribe "Thunder Client"

### Crear una colección (recomendado)
1. En Thunder Client, haz clic en **Collections** (panel izquierdo)
2. Clic en **New Collection** → nómbrala `QuickReserve`
3. Dentro, crea subcarpetas: `Auth`, `Restaurants`, `Reservations`
4. Guarda cada petición de esta guía en su carpeta correspondiente

---

## Peticiones de prueba — flujo completo

> Sigue el orden indicado. Los pasos que requieren token dependen del login previo.

---

### AUTH

#### [POST] Registrar restaurante
- **URL**: `http://localhost:3000/api/auth/register`
- **Method**: POST
- **Body** → JSON:
```json
{
  "name": "La Trattoria",
  "email": "mario@restaurant.com",
  "password": "secret123",
  "phone": "600123456",
  "role": "RESTAURANT"
}
```
- **Respuesta esperada** (201):
```json
{
  "id": 1,
  "name": "La Trattoria",
  "email": "mario@restaurant.com",
  "phone": "600123456",
  "role": "RESTAURANT",
  "created_at": "2026-04-15T10:00:00.000Z"
}
```

---

#### [POST] Registrar cliente
- **URL**: `http://localhost:3000/api/auth/register`
- **Method**: POST
- **Body** → JSON:
```json
{
  "name": "Ana García",
  "email": "ana@client.com",
  "password": "secret123",
  "phone": "611222333",
  "role": "CLIENT"
}
```

---

#### [POST] Login restaurante → obtener token
- **URL**: `http://localhost:3000/api/auth/login`
- **Method**: POST
- **Body** → JSON:
```json
{
  "email": "mario@restaurant.com",
  "password": "secret123"
}
```
- **Respuesta esperada** (200):
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "name": "La Trattoria",
    "email": "mario@restaurant.com",
    "role": "RESTAURANT"
  }
}
```
> ⚠️ **Copia el valor de `access_token`** — lo necesitarás en las peticiones de Restaurants y Reservations.

---

#### [POST] Login cliente → obtener token
- **URL**: `http://localhost:3000/api/auth/login`
- **Method**: POST
- **Body** → JSON:
```json
{
  "email": "ana@client.com",
  "password": "secret123"
}
```
> ⚠️ **Copia también este `access_token`** — es el token del cliente.

---

### RESTAURANTS

#### [GET] Listar todos los restaurantes (sin token)
- **URL**: `http://localhost:3000/api/restaurants`
- **Method**: GET
- **Auth**: ninguna
- **Respuesta esperada**: array con todos los restaurantes

---

#### [GET] Buscar restaurante por nombre (sin token)
- **URL**: `http://localhost:3000/api/restaurants?search=trattoria`
- **Method**: GET
- **Auth**: ninguna

---

#### [GET] Ver perfil + disponibilidad (sin token)
- **URL**: `http://localhost:3000/api/restaurants/1?date=2026-04-15&time=20:00`
- **Method**: GET
- **Auth**: ninguna
- **Respuesta esperada**: perfil del restaurante con campo `availability` calculado

---

#### [POST] Crear restaurante (requiere token RESTAURANT)
- **URL**: `http://localhost:3000/api/restaurants`
- **Method**: POST
- **Auth** → Bearer Token: `<pega el token del restaurante>`
- **Body** → JSON:
```json
{
  "name": "La Trattoria",
  "location": "Calle Mayor 10, Madrid",
  "opening_hours": {
    "lunes": "12:00-23:00",
    "martes": "12:00-23:00",
    "miercoles": "12:00-23:00",
    "jueves": "12:00-23:00",
    "viernes": "12:00-00:00",
    "sabado": "12:00-00:00",
    "domingo": "12:00-22:00"
  },
  "total_tables": 10
}
```

---

#### [PUT] Actualizar restaurante (requiere token RESTAURANT propietario)
- **URL**: `http://localhost:3000/api/restaurants/1`
- **Method**: PUT
- **Auth** → Bearer Token: `<token del restaurante>`
- **Body** → JSON:
```json
{
  "total_tables": 15,
  "location": "Gran Vía 45, Madrid"
}
```

---

### RESERVATIONS

#### [POST] Crear reserva (requiere token CLIENT)
- **URL**: `http://localhost:3000/api/reservations`
- **Method**: POST
- **Auth** → Bearer Token: `<token del cliente>`
- **Body** → JSON:
```json
{
  "restaurant_id": 1,
  "date": "2026-04-15",
  "time": "20:00",
  "guests": 2
}
```
- **Respuesta esperada** (201): reserva con `status: "pending"` e `id` único

---

#### [GET] Ver mis reservas — cliente (requiere token CLIENT)
- **URL**: `http://localhost:3000/api/reservations/mine`
- **Method**: GET
- **Auth** → Bearer Token: `<token del cliente>`

---

#### [GET] Ver reservas del restaurante con filtros (requiere token RESTAURANT)
- **URL**: `http://localhost:3000/api/reservations/restaurant/1`
- **Method**: GET
- **Auth** → Bearer Token: `<token del restaurante>`
- **Filtros opcionales** (añadir a la URL):
  - Por fecha: `?date=2026-04-15`
  - Por estado: `?status=pending`
  - Ambos: `?date=2026-04-15&status=pending`

---

#### [PATCH] Restaurante acepta reserva (requiere token RESTAURANT)
- **URL**: `http://localhost:3000/api/reservations/1/status`
  *(cambia el `1` por el id de la reserva creada)*
- **Method**: PATCH
- **Auth** → Bearer Token: `<token del restaurante>`
- **Body** → JSON:
```json
{
  "status": "confirmed"
}
```
- **Respuesta esperada**: reserva con `status: "confirmed"`

---

#### [PATCH] Cancelar reserva — cliente (requiere token CLIENT)
- **URL**: `http://localhost:3000/api/reservations/1/status`
- **Method**: PATCH
- **Auth** → Bearer Token: `<token del cliente>`
- **Body** → JSON:
```json
{
  "status": "cancelled"
}
```

---

## Errores esperados (para verificar validaciones)

### Intentar reservar sin disponibilidad (Req 9)
Crea 10 reservas confirmadas para el mismo restaurante/fecha/hora y luego intenta crear una más:
- **Respuesta esperada** (400):
```json
{
  "statusCode": 400,
  "message": "No hay mesas disponibles para la fecha y hora seleccionadas"
}
```

### Intentar crear restaurante con token de cliente
- **Respuesta esperada** (403):
```json
{
  "statusCode": 403,
  "message": "No tienes permisos para realizar esta acción"
}
```

### Login con contraseña incorrecta
- **Body**:
```json
{
  "email": "ana@client.com",
  "password": "wrongpassword"
}
```
- **Respuesta esperada** (401):
```json
{
  "statusCode": 401,
  "message": "Credenciales incorrectas"
}
```

### Petición sin token a endpoint protegido
- **Respuesta esperada** (401):
```json
{
  "statusCode": 401,
  "message": "Unauthorized"
}
```

---

## Verificar persistencia con SQLite Viewer

Después de hacer las peticiones anteriores:
1. Abre `backend/quickreserve.sqlite` en VS Code
2. Comprueba en la tabla `users`: deberían aparecer los 2 usuarios registrados
3. Comprueba en la tabla `restaurants`: el restaurante creado con sus datos
4. Comprueba en la tabla `reservations`: la reserva con su estado actualizado
5. Para el campo `password` en `users`: verás algo como `$2b$10$xyz...` — eso es bcrypt, nunca la contraseña en claro ✅
