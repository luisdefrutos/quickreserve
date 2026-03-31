# Guía de Kiro — Instalación y uso con QuickReserve

## ¿Qué es Kiro?

Kiro es un IDE basado en VS Code, desarrollado por Amazon, orientado al desarrollo **spec-driven** (guiado por especificaciones). Su propuesta de valor es que el agente de IA no solo escribe código, sino que parte de documentos de requisitos, diseño y tareas estructuradas antes de tocar una línea de código.

Página oficial: https://kiro.dev

---

## Instalación

### Paso 1 — Descargar Kiro

1. Ve a https://kiro.dev
2. Haz clic en **Download** y selecciona tu sistema operativo (Windows / macOS / Linux)
3. Descarga el instalador (`.exe` en Windows)

### Paso 2 — Instalar

Windows:
```powershell
# Ejecuta el instalador descargado
.\KiroSetup.exe
# Sigue el asistente (siguiente → siguiente → instalar)
```

Al finalizar, Kiro aparece como una aplicación independiente. **No modifica ni reemplaza VS Code**.

### Paso 3 — Iniciar sesión (AWS Builder ID)

Al abrir Kiro por primera vez:
1. Haz clic en **Sign in**
2. Selecciona **AWS Builder ID** (cuenta gratuita, no requiere tarjeta de crédito)
3. Se abre el navegador — crea la cuenta o inicia sesión
4. Vuelve a Kiro: el agente queda activado

### Paso 4 — Abrir el proyecto

```powershell
# Opción A: desde línea de comandos (si Kiro está en el PATH)
kiro C:\ProyectosRepositorio\quickreserve

# Opción B: desde la UI de Kiro
# File → Open Folder → selecciona C:\ProyectosRepositorio\quickreserve
```

---

## Estructura .kiro del proyecto

Una vez abierto el proyecto, Kiro detecta automáticamente la carpeta `.kiro/`:

```
quickreserve/
└── .kiro/
    ├── steering/              ← Contexto siempre activo para el agente
    │   ├── product.md         ← Qué es QuickReserve, sus actores y objetivos
    │   ├── tech.md            ← Stack técnico: Angular, NestJS, SQLite, TypeORM
    │   └── structure.md       ← Estructura de carpetas del monorepo
    └── specs/
        └── quickreserve/      ← Spec completa de la feature
            ├── requirements.md  ← Requisitos en formato EARS (10 REQs)
            ├── design.md        ← Diseño técnico: entidades, API, componentes
            └── tasks.md         ← Lista de tareas con trazabilidad a requisitos
```

### Steering files (`.kiro/steering/`)

Los archivos de steering son **contexto persistente** que Kiro inyecta en cada conversación con el agente. Sirven para que el agente siempre conozca:
- El propósito del producto (`product.md`)
- El stack técnico y convenciones (`tech.md`)
- La estructura de carpetas del proyecto (`structure.md`)

No necesitas explicarle al agente el stack cada vez que abres una conversación nueva.

### Spec files (`.kiro/specs/`)

Los specs son el núcleo del flujo spec-driven. Kiro trabaja con tres documentos en orden:

| Documento | Propósito | Estado en QuickReserve |
|---|---|---|
| `requirements.md` | QUÉ debe hacer el sistema (EARS) | ✅ Completo |
| `design.md` | CÓMO se implementa (arquitectura, API, modelos) | ✅ Completo |
| `tasks.md` | QUÉ tareas específicas implementar, en orden | ✅ Completo |

---

## Flujo de trabajo spec-driven con Kiro

### El flujo ideal (proyecto nuevo)

```
1. Escribes requirements.md  (con el agente o manualmente)
        ↓
2. Pides a Kiro que genere design.md  basándose en los requisitos
        ↓
3. Pides a Kiro que genere tasks.md  basándose en el diseño
        ↓
4. Ejecutas las tareas una por una (Kiro escribe el código)
        ↓
5. Verificas que cada tarea satisface el requisito correspondiente
```

### Cómo pedir al agente que ejecute una tarea

En el panel de chat de Kiro (Agent mode):

```
Ejecuta la tarea 1.11 del spec quickreserve.
Implementa los endpoints de restaurantes tal como describe design.md sección "API endpoints".
Sigue las convenciones de tech.md.
```

Kiro leerá los tres archivos del spec, generará el código y te pedirá confirmación antes de escribir archivos.

### Cómo pedir que genere los docs del spec (proyecto nuevo)

```
# Generar design.md desde requirements.md
Basándote en .kiro/specs/quickreserve/requirements.md y el stack de .kiro/steering/tech.md,
genera el archivo design.md con: modelo de datos, endpoints API, arquitectura de componentes Angular.

# Generar tasks.md desde design.md
Basándote en design.md, genera tasks.md con tareas ordenadas, indicando
qué archivo implementa cada tarea y a qué requisito corresponde.
```

---

## Demostración: añadir una feature nueva

Supongamos que quieres añadir **notificaciones por email** (nueva feature no implementada).

### Paso 1 — Añadir el requisito

Edita `.kiro/specs/quickreserve/requirements.md` y agrega:

```markdown
### REQ-11 — Email de confirmación
WHEN a reservation status changes to 'confirmed'
THE SYSTEM SHALL send an email to the client with the reservation details.
```

### Paso 2 — Pedir el diseño al agente

En Kiro chat:
```
REQ-11 acaba de agregarse a requirements.md.
Actualiza design.md para incluir el módulo de email:
- Qué librería usar (nodemailer / @nestjs-modules/mailer)
- Dónde se dispara el email (reservations.service.ts)
- Qué datos incluye el email
```

### Paso 3 — Pedir las tareas

```
Agrega a tasks.md las tareas necesarias para implementar REQ-11,
en la sección "Phase 1 — Backend".
```

### Paso 4 — Implementar

```
Ejecuta la primera tarea de REQ-11: instala @nestjs-modules/mailer y configura el módulo.
```

Kiro genera los archivos, edita `app.module.ts` y espera tu aprobación.

---

## Comparativa: VS Code + GitHub Copilot vs Kiro

| Aspecto | VS Code + GitHub Copilot | Kiro |
|---|---|---|
| **Contexto de proyecto** | `.github/copilot-instructions.md` (manual) | `.kiro/steering/` (automático y estructurado) |
| **Especificaciones** | El desarrollador las redacta y las pega en el chat | Kiro las lee automáticamente desde `.kiro/specs/` |
| **Generación de código** | Copilot sugiere línea a línea o bloque a bloque | Kiro ejecuta tareas completas con contexto del spec |
| **Trazabilidad** | Ninguna nativa | `tasks.md` mapea tareas → requisitos → archivos |
| **Aprobación de cambios** | Inline (acepta/rechaza sugerencias) | Diff review antes de aplicar al sistema de archivos |
| **Casos de uso fuertes** | Autocompletado, refactoring, explicación de código | Features completas desde requisitos, onboarding de equipo |
| **Curva de aprendizaje** | Baja (extensión de VS Code) | Media (nuevo IDE, nuevos conceptos de spec) |
| **Precio** | GitHub Copilot (pago, con trial) | Kiro con AWS Builder ID (actualmente gratuito en beta) |

### Cuándo usar cada uno

**VS Code + Copilot** es ideal para:
- Desarrollo cotidiano y autocompletado rápido
- Refactoring y debugging
- Proyectos donde el equipo ya conoce el codebase
- Cuando no hay specs formales

**Kiro** es ideal para:
- Iniciar proyectos nuevos con specs definidas
- Onboarding de nuevos miembros (leen el spec, no el código)
- Features complejas que necesitan contexto amplio
- Equipos que quieren trazabilidad requisito → código

---

## Referencia rápida de comandos Kiro

```bash
# Abrir proyecto en Kiro (si está en PATH)
kiro .

# Ver steering files detectados
# En Kiro UI: panel izquierdo → "Steering" o "Context"

# Ejecutar spec step by step
# En el chat: "Run task 1.1 from spec quickreserve"

# Generar spec desde cero
# En el chat: "@spec create requirements for [feature description]"
```

---

## Troubleshooting

### Kiro no detecta los steering files
- Asegúrate de que la carpeta `.kiro/` está en la **raíz del workspace** (no en una subcarpeta)
- Recarga la ventana: `Ctrl+Shift+P` → `Developer: Reload Window`

### El agente no encuentra el spec
- Verifica que los archivos existen: `.kiro/specs/quickreserve/requirements.md`, `design.md`, `tasks.md`
- En el chat, referencia explícitamente: "basándote en `.kiro/specs/quickreserve/requirements.md`..."

### Error de autenticación (AWS Builder ID)
- `Ctrl+Shift+P` → `Kiro: Sign Out` → vuelve a iniciar sesión
- Verifica que tienes conexión a internet activa

### El agente modifica archivos sin pedir permiso
- En Settings (`Ctrl+,`): busca `kiro.autoApply` y ponlo en `false`
- Así Kiro siempre mostrará un diff y pedirá confirmación
