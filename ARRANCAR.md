# CÓMO ARRANCAR QUICKRESERVE — Guía paso a paso

> Si sigues esta guía en orden y sin saltarte nada, el proyecto funcionará.
> Si algo falla, lee el apartado "Qué hacer si algo va mal" al final.

---

## ANTES DE EMPEZAR — Comprueba que tienes instalado lo necesario

Abre **PowerShell** (no el cmd de toda la vida, el PowerShell) y ejecuta estos comandos uno a uno.
Si alguno da error, ve a la sección de instalación correspondiente.

```powershell
node -v
```
Tiene que aparecer algo como `v24.x.x` o `v20.x.x`.
Si aparece "no se reconoce como comando", instala Node.js desde https://nodejs.org (descarga la versión LTS).

```powershell
npm -v
```
Tiene que aparecer algo como `11.x.x` o `10.x.x`.
Si node funciona, npm viene incluido — no necesitas instalar nada más.

```powershell
git -v
```
Tiene que aparecer `git version 2.x.x`.
Si no, instala Git desde https://git-scm.com.

---

## PASO 1 — Abre el proyecto en VS Code

1. Abre **VS Code**
2. Menú `File` → `Open Folder...`
3. Navega hasta `C:\ProyectosRepositorio\quickreserve`
4. Haz clic en **Seleccionar carpeta**

Verás en el panel izquierdo las carpetas `backend/`, `frontend/`, `.kiro/`, etc.

---

## PASO 2 — Abre DOS terminales en VS Code

Necesitas dos terminales abiertas al mismo tiempo: una para el backend y otra para el frontend.

**Cómo abrir la primera terminal:**
- Menú `Terminal` → `New Terminal`
- O atajo de teclado: `` Ctrl+` `` (la tecla del acento grave, junto al 1)

**Cómo abrir la segunda terminal:**
- En el panel de terminales, haz clic en el icono `+` (está arriba a la derecha del panel de terminal)
- O menú `Terminal` → `New Terminal` otra vez

Ahora tienes dos terminales. Puedes cambiar entre ellas haciendo clic en sus nombres en el panel inferior.

---

## PASO 3 — Arranca el BACKEND (terminal 1)

En la **primera terminal**, escribe estos comandos uno a uno:

```powershell
cd C:\ProyectosRepositorio\quickreserve\backend
```
Esto te mete dentro de la carpeta del backend. El prompt cambiará y mostrará `backend>` al final.

```powershell
npm run start:dev
```
Este comando arranca el servidor. La primera vez puede tardar entre 10 y 30 segundos.

**¿Cómo sé que está funcionando?**

Verás una pantalla llena de texto en verde. Cuando aparezca algo parecido a esto, ya está listo:

```
[Nest] LOG  Application is running on: http://localhost:3000
```

⚠️ **MUY IMPORTANTE:** No cierres esta terminal. Si la cierras, el backend se apaga y el frontend no funciona.
Déjala corriendo y pasa a la segunda terminal.

---

## PASO 4 — Arranca el FRONTEND (terminal 2)

En la **segunda terminal** (la que acabas de abrir), escribe:

```powershell
cd C:\ProyectosRepositorio\quickreserve\frontend
```

```powershell
ng serve --open
```

Este comando arranca el frontend. La primera vez puede tardar entre 15 y 60 segundos mientras compila.

**¿Cómo sé que está funcionando?**

Verás que el navegador se abre solo en `http://localhost:4200`.
En la terminal verás algo como:

```
✔ Compiled successfully.
```

⚠️ **MUY IMPORTANTE:** Tampoco cierres esta terminal.

---

## PASO 5 — Verifica que todo funciona

Abre el navegador (si no se ha abierto solo) y ve a:

```
http://localhost:4200
```

Deberías ver la pantalla de lista de restaurantes. Si ves "La Trattoria" en la lista, todo está funcionando.

Para verificar que el backend responde, abre otra pestaña del navegador y ve a:

```
http://localhost:3000/api/restaurants
```

Verás un JSON con los datos del restaurante. Si lo ves, el backend funciona.

---

## PASO 6 — Prueba el flujo completo (opcional pero recomendado)

Abre una **tercera terminal** en VS Code y ejecuta el script de pruebas:

```powershell
cd C:\ProyectosRepositorio\quickreserve
.\test-api.ps1
```

Si los 11 pasos terminan con un mensaje verde que dice "Todos los tests pasaron OK", la aplicación funciona perfectamente de principio a fin.

---

## RESUMEN — Lo que tienes que hacer cada vez que quieras usar el proyecto

| Orden | Terminal | Comando | Qué hace |
|-------|----------|---------|----------|
| 1º | Terminal 1 | `cd C:\ProyectosRepositorio\quickreserve\backend` | Entrar al backend |
| 2º | Terminal 1 | `npm run start:dev` | Arrancar el servidor API |
| 3º | Terminal 2 | `cd C:\ProyectosRepositorio\quickreserve\frontend` | Entrar al frontend |
| 4º | Terminal 2 | `ng serve --open` | Arrancar la web y abrir el navegador |

Espera a que los dos digan que están listos antes de usar la aplicación.

---

## Cuentas de prueba que ya existen en la base de datos

| Rol | Email | Contraseña |
|-----|-------|------------|
| Restaurante | mario@restaurant.com | secret123 |
| Cliente | ana@client.com | secret123 |

Estas cuentas ya están creadas. Puedes usarlas directamente para entrar sin registrarte.

---

## QUÉ HACER SI ALGO VA MAL

### "cd backend" no encuentra la carpeta

Asegúrate de que estás en la carpeta correcta. Escribe:
```powershell
dir C:\ProyectosRepositorio\quickreserve
```
Si ves las carpetas `backend` y `frontend`, el proyecto está bien. Si no, el proyecto está en otra ruta — pregúntale a quien te lo haya dado.

### "npm run start:dev" da error de módulos

Los módulos no están instalados. Escribe:
```powershell
npm install
```
Espera a que termine y vuelve a intentar `npm run start:dev`.

### "ng serve" da error: "ng no se reconoce como comando"

Angular CLI no está instalado globalmente. Escribe:
```powershell
npm install -g @angular/cli
```
Espera a que termine y vuelve a intentar `ng serve --open`.

### El navegador abre pero la pantalla está en blanco

Espera 30 segundos más. Angular necesita tiempo para compilar la primera vez.
Si sigue en blanco, mira si en la terminal del frontend hay algún error en rojo.

### El frontend abre pero no carga datos (pantalla vacía sin restaurantes)

El backend no está corriendo. Vuelve a la terminal 1 y comprueba que ves el mensaje
`Application is running on: http://localhost:3000`.

### "Puerto 3000 ya está en uso"

Hay otra instancia del backend corriendo. Ciérrala así:
```powershell
Stop-Process -Name "node" -Force
```
Después vuelve a ejecutar `npm run start:dev`.

### "Puerto 4200 ya está en uso"

Igual, hay otro Angular corriendo:
```powershell
Stop-Process -Id (Get-NetTCPConnection -LocalPort 4200).OwningProcess -Force
```
Después vuelve a ejecutar `ng serve --open`.

### Nada de esto funciona

Reinicia el ordenador y vuelve a empezar desde el Paso 3. Soluciona el 90% de los casos extraños.
