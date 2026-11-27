# SICA · Sistema Integrado de Cuidados Animales

Aplicación full-stack para la gestión integral de una clínica veterinaria y su programa de adopciones: mascotas y tutores, citas, historial clínico, vacunas, adopciones, inventario/farmacia y usuarios con roles.

![SICA](frontend/public/logo.png)

## Demo en vivo

**Link definitivo (Render):** https://sica-s84e.onrender.com

Ese es el link que hay que compartir: funciona en cualquier dispositivo y no depende de que tu computadora esté encendida. La primera carga puede tardar un momento porque el plan free de Render suspende el servicio tras ~15 minutos de inactividad (ver [Mantenerlo siempre activo](#mantenerlo-siempre-activo)).

### Demo local (opcional)

Solo para pruebas en tu PC: levanta un túnel temporal de Cloudflare sobre `demo-tunnel.db`:

```powershell
.\INICIAR-DEMO.ps1   # abre el backend y el túnel, y muestra la URL
.\DETENER-DEMO.ps1   # los detiene al terminar
```

> Esta URL **no es para compartir**: el túnel es temporal, cambia en cada inicio y deja de responder si el equipo se apaga, se suspende o se cierran las ventanas. Para el link público usa siempre el de Render.

## Contenido

- [Requisitos](#requisitos)
- [Inicio rápido](#inicio-rápido)
- [Cuentas de demostración](#cuentas-de-demostración)
- [Módulos](#módulos)
- [Roles y permisos](#roles-y-permisos)
- [Arquitectura](#arquitectura)
- [API](#api)
- [Scripts](#scripts)
- [Producción](#producción)
- [Solución de problemas](#solución-de-problemas)

## Requisitos

- Node.js 18 o superior
- npm 9 o superior
- Windows, macOS o Linux

No hace falta instalar una base de datos: se usa **SQLite** en desarrollo.

## Inicio rápido

Desde la raíz del proyecto:

```bash
# 1. Instala dependencias y crea/llena la base de datos de demostración
npm run setup

# 2. Levanta backend y frontend juntos
npm run dev
```

Luego abre **http://localhost:5173** (Vite abre el navegador automáticamente).

- Frontend (desarrollo): http://localhost:5173
- API: http://localhost:4000/api
- Salud de la API: http://localhost:4000/api/health

`npm run setup` es idempotente: instala dependencias, crea `backend/.env` si no existe y **reinicia** los datos de demostración con `prisma db push` + seed.

## Cuentas de demostración

| Rol | Correo | Contraseña |
| --- | --- | --- |
| Administrador | `admin@sica.com` | `admin123` |
| Veterinario | `vet@sica.com` | `vet123` |
| Recepción | `recepcion@sica.com` | `recepcion123` |
| Tutor | `tutor@sica.com` | `tutor123` |

Las credenciales de demostración se ingresan manualmente en el formulario de inicio de sesión.

## Registro de cuentas

La pantalla de inicio de sesión tiene dos pestañas: **Iniciar sesión** y **Crear cuenta**. Al registrarse solo se pueden elegir tres perfiles:

- **Tutor**: crea automáticamente su ficha de tutor para vincular mascotas, citas y adopciones.
- **Veterinario**: acceso al panel clínico, su agenda y sus pacientes.
- **Recepción**: acceso a la agenda global, tutores, mascotas e inventario.

El rol **Administrador** no aparece en el registro: solo un administrador existente puede asignarlo desde **Usuarios**. La restricción se valida en el backend (`POST /api/auth/register`), no solo en la interfaz.

## Módulos

- **Dashboard**: cada rol tiene su propio panel. El tutor ve sus mascotas, sus próximas citas, sus vacunas y sus solicitudes; el veterinario ve solo su agenda, sus consultas y sus pacientes; administración y recepción ven el resumen global de la clínica.
- **Mascotas**: ficha completa (especie, raza, sexo, peso, microchip, foto, estado) y tutor asociado. El tutor ve y edita solo sus mascotas y puede registrar nuevas; el personal ve todas.
- **Tutores**: datos de contacto, dirección, notas y mascotas vinculadas. Cada cuenta de tutor tiene su propio registro (`/api/owners/me`) que puede consultar y actualizar sin ver los de los demás.
- **Citas**: agenda con filtros (todas, hoy, próximas, pendientes, atendidas, canceladas), cambio de estado y CRUD. El tutor solicita citas (quedan `PENDIENTE`) y puede cancelarlas; el veterinario ve solo las suyas.
- **Calendario** (`/calendario`): vista mensual personalizada. El tutor ve las citas de sus mascotas, el veterinario solo las que tiene asignadas y administración/recepción la agenda completa, con detalle por día y resumen por estado.
- **Historial clínico**: consultas, diagnósticos, tratamientos, peso/temperatura y vacunas por mascota. El tutor accede únicamente al historial de sus mascotas.
- **Adopciones**: publicaciones, solicitudes, aprobación/rechazo y transición automática de la mascota a `ADOPTADO`. El tutor explora las mascotas disponibles, envía solicitudes con sus datos precargados y sigue su estado en “Mis solicitudes”.
- **Consejos para las mascotas** (`/consejos`): guía de cuidado con filtros por especie, categoría y búsqueda, señales de urgencia y checklist para un nuevo integrante.
- **Mensajería** (`/mensajes`): canal directo tutor ↔ veterinario con mensajes de texto, emojis, audios grabados desde el navegador y coordinación de llamadas (solicitar, aceptar, finalizar y registro de duración). Incluye un **canal de emergencias** separado que muestra un aviso y pide confirmación («¿Es realmente una emergencia?») antes de cada envío, además de un contador de no leídos en el menú. Solo tutores y veterinarios tienen acceso.
  - Los audios se graban con `MediaRecorder` (máximo 90 s) y se guardan como data URL en la base.
  - Las llamadas se coordinan dentro de la app con estados `SOLICITADA → ACEPTADA → FINALIZADA` y un enlace `tel:` al teléfono del contacto como respaldo; no transportan audio por WebRTC.
- **Inventario**: insumos y medicamentos, mínimos de stock, alertas y movimientos de entrada/salida.
- **Usuarios y roles**: alta, edición, activación/desactivación y cambio de rol (solo administradores). Al crear un usuario `TUTOR` se provisiona automáticamente su registro de tutor.

## Roles y permisos

| Acción | ADMIN | VETERINARIO | RECEPCION | TUTOR |
| --- | :---: | :---: | :---: | :---: |
| Ver su propio dashboard personalizado | ✅ | ✅ | ✅ | ✅ |
| Ver todas las mascotas, tutores y citas | ✅ | ✅ (pacientes) | ✅ | ❌ |
| Gestionar mascotas, tutores, citas e historial | ✅ | ✅ | ✅ | Solo las propias |
| Agregar y editar sus propias mascotas | ✅ | ✅ | ✅ | ✅ |
| Eliminar mascotas | ✅ | ✅ | ✅ | ❌ |
| Solicitar una cita | ✅ | ✅ | ✅ | ✅ (queda `PENDIENTE`) |
| Cancelar una cita | ✅ | ✅ | ✅ | Solo las propias |
| Ver calendario | Global | Solo sus citas | Global | Solo sus mascotas |
| Chatear con tutores/veterinarios (texto, emojis, audios) | ❌ | ✅ | ❌ | ✅ |
| Enviar mensajes por el canal de emergencias | ❌ | ✅ | ❌ | ✅ |
| Solicitar y coordinar llamadas desde el chat | ❌ | ✅ | ❌ | ✅ |
| Solicitar una adopción y seguir su estado | ✅ | ✅ | ✅ | ✅ |
| Ver equipo (`/api/users/staff`) | ✅ | ✅ | ✅ | ✅ |
| Administrar usuarios y roles | ✅ | ❌ | ❌ | ❌ |
| Ver inventario | ✅ | ✅ | ✅ | ❌ |

El alcance por rol se aplica en el backend (`backend/src/lib/scope.js`), de modo que los filtros no dependen solo de la interfaz. Un tutor nunca puede consultar mascotas, citas ni historial de otros tutores; un veterinario solo accede a las citas y consultas que tiene asignadas, aunque conserva la vista clínica de todos los pacientes para atenderlos con seguridad.

## Arquitectura

```
SICA/
├─ package.json              # scripts raíz (setup, dev, build, start)
├─ render.yaml               # despliegue HTTPS + PostgreSQL en Render
├─ backend/
│  ├─ .env.example          # variables de entorno de referencia
│  ├─ prisma/
│  │  ├─ schema.prisma      # modelo de datos (SQLite)
│  │  ├─ seed.js            # datos de demostración
│  │  └─ dev.db             # base local (generada, no versionada)
│  └─ src/
│     ├─ index.js           # Express, rutas y servido del build
│     ├─ config.js          # puerto, JWT, entorno
│     ├─ middleware/        # autenticación, roles y errores
│     ├─ routes/            # auth, users, owners, pets, appointments,
│     │                     # clinical, adoptions, inventory, messages, dashboard
│     └─ lib/, utils/       # Prisma, alcance por rol (scope.js), validación
└─ frontend/
   ├─ vite.config.js        # proxy /api -> localhost:4000
   ├─ capacitor.config.json # app Android (com.sica.app)
   ├─ android/              # proyecto nativo generado por Capacitor
   └─ src/
      ├─ pages/             # Login, Dashboard, Pets, Calendar, Messages, Tips...
      ├─ components/        # Layout con navegación por rol, UI compartida
      ├─ context/           # sesión, rol y tutor vinculado
      └─ lib/               # cliente Axios y formato de fechas/números
```

**Stack**

- Backend: Node.js + Express 4, Prisma 5, SQLite (local) / PostgreSQL (producción), JWT (`jsonwebtoken`), bcryptjs, Zod, Morgan, CORS.
- Frontend: React 18, Vite 5, React Router 6, Tailwind CSS 3, Axios, Recharts, lucide-react.
- Móvil: Capacitor 8 (Android), reutilizando el mismo frontend.
- Monorepo con `concurrently`: un solo `npm run dev` levanta ambos servidores.

## API

Todas las rutas (salvo `POST /api/auth/login` y `GET /api/health`) requieren `Authorization: Bearer <token>`.

| Recurso | Base | Operaciones |
| --- | --- | --- |
| Autenticación | `/api/auth` | `POST /login`, `POST /register`, `GET /me`, `PUT /me`, `PATCH /me`, `DELETE /me` (perfil propio) |
| Usuarios | `/api/users` | CRUD (ADMIN), `GET /staff` (cualquier usuario autenticado) |
| Tutores | `/api/owners` | CRUD (personal), `GET/PATCH /me` (tutor), búsqueda y detalle con mascotas |
| Mascotas | `/api/pets` | CRUD y filtros; el tutor solo ve y edita las suyas y puede crear |
| Citas | `/api/appointments` | CRUD, filtros y cambio de estado; el tutor solicita y cancela las suyas |
| Historial clínico | `/api/clinical-records` | CRUD por mascota (el tutor solo lectura de las suyas) |
| Vacunas | `/api/vaccinations` | CRUD por mascota (el tutor solo lectura de las suyas) |
| Adopciones | `/api/adoptions` | CRUD de publicaciones y solicitudes, `GET /mine`, aprobación/rechazo |
| Mensajería | `/api/messages` | `GET /` (`?emergency=true/false`), `GET /unread`, `GET /:id`, `POST /`, `POST /:id/messages` (texto/audio), `POST /:id/calls`, `PATCH /:id/calls/:messageId` |
| Inventario | `/api/inventory` | CRUD, movimientos de stock y alertas |
| Dashboard | `/api/dashboard` | Métricas, listas y gráficos según el rol autenticado |

Errores en formato JSON: `{ "error": "mensaje" }` (validaciones con detalle en `details` cuando aplica).

## Scripts

Desde la raíz:

| Script | Descripción |
| --- | --- |
| `npm run setup` | Instala todo y prepara la base con datos demo |
| `npm run dev` | Backend (`:4000`) + frontend (`:5173`) en modo desarrollo |
| `npm run db:setup` | Crea el esquema y ejecuta el seed |
| `npm run db:seed` | Vuelve a cargar los datos de demostración |
| `npm run build` | Genera el build de producción del frontend |
| `npm start` | Sirve API + build estático desde el backend |
| `npm --prefix frontend run mobile:sync` | Compila para móvil y copia los archivos al proyecto Android |
| `npm --prefix frontend run mobile:apk` | Genera el APK de depuración |
| `npm --prefix frontend run mobile:open` | Abre el proyecto Android en Android Studio |

En `backend/`: `npm run dev`, `npm start`, `npm run db:push`, `npm run db:seed`, `npm run prisma:generate`, `npm run db:deploy` (PostgreSQL de producción) y `npm run db:bootstrap` (crea el administrador inicial si la base está vacía).

## Producción y HTTPS (Render)

El repositorio incluye `render.yaml`, un Blueprint que crea la web y su base PostgreSQL con HTTPS automático.

1. Sube el proyecto a un repositorio de GitHub (sin `node_modules`, `.env` ni `dev.db`).
2. En [render.com](https://render.com) elige **New → Blueprint** y conecta el repositorio.
3. Render detectará `render.yaml`. Cuando lo pida, define `ADMIN_PASSWORD` (la contraseña del administrador inicial).
4. Pulsa **Apply** y espera el primer build (instala dependencias, prepara PostgreSQL, crea el administrador y compila el frontend).
5. Tu web quedará en una URL HTTPS como `https://sica-s84e.onrender.com` (el nombre puede variar si ya está ocupado). Usa siempre esa URL, no la del túnel local.

Qué hace el despliegue:

- `npm run db:deploy` genera `backend/prisma/schema.deploy.prisma` a partir del esquema SQLite, cambiando el motor a PostgreSQL, y ejecuta `prisma db push` + `prisma generate`.
- `npm run db:bootstrap` solo actúa si la base está vacía: crea el administrador con `ADMIN_EMAIL` / `ADMIN_PASSWORD`. En los siguientes despliegues no borra nada.
- `npm run build` genera `frontend/dist`, que Express sirve junto a la API en el mismo dominio.

**Base de datos**

- Desarrollo local: **SQLite** (`backend/prisma/dev.db`), sin instalar nada.
- Producción: **PostgreSQL** (la base gratuita de Render o una de [Neon](https://neon.tech)). Solo cambia `DATABASE_URL`.
- La base gratuita de Render caduca a los 30 días. Para algo permanente, crea una base en Neon y pega su cadena de conexión en la variable `DATABASE_URL` del servicio en Render.
- Para cargar los datos de demostración en producción, define `SEED_DEMO=true` **solo en el primer despliegue** con la base vacía.

**Mantenerlo siempre activo**

El plan free de Render suspende el servicio después de ~15 minutos sin peticiones. El repo incluye `.github/workflows/keep-alive.yml`, que hace un ping a `/api/health` cada 10 minutos desde GitHub Actions. Después de crear el servicio, configura en el repo la variable `RENDER_URL` con la URL real (por ejemplo `https://sica-s84e.onrender.com`); si no la defines se usa ese valor por defecto. Si tu plan es de pago, el ping no es necesario.

**Seguridad mínima antes de publicar**

- Usa una contraseña de administrador distinta de `admin123`.
- `JWT_SECRET` se genera automáticamente con Render (`generateValue: true`).
- El registro público de veterinarios y recepción está habilitado por diseño; si la clínica lo requiere, un administrador puede desactivar cuentas desde **Usuarios**.

## App móvil Android (Capacitor)

La app móvil es la **misma aplicación React** empaquetada con [Capacitor](https://capacitorjs.com), por lo que comparte diseño, módulos y API con la web. No es una reescritura: el APK carga los archivos compilados del frontend y se comunica con la API HTTPS.

Requisitos: Node 20+, JDK 21 y Android SDK 36 (o Android Studio).

```bash
cd frontend

# 1. Indica la URL HTTPS de la API desplegada
#    (edita VITE_API_URL en .env.mobile)

# 2. Compila el frontend y sincroniza el proyecto Android
npm run mobile:sync

# 3. Genera el APK de depuración
npm run mobile:apk
```

El APK queda en `frontend/android/app/build/outputs/apk/debug/app-debug.apk` y se instala en cualquier Android 7.0 o superior. Para abrirlo en Android Studio usa `npm run mobile:open`.

- Icono y splash se generan desde `frontend/assets/` con `npx capacitor-assets generate --android`.
- La web muestra un botón **Descargar APK** en el inicio de sesión y en el menú lateral. El archivo se sirve desde `backend/public/SICA-android.apk` mediante la ruta `/SICA-android.apk`.
- La app exige HTTPS (no permite tráfico sin cifrar) y declara el permiso de Internet.
- Si cambias la URL del backend, edita `frontend/.env.mobile`, ejecuta `npm run mobile:sync` y vuelve a generar el APK. Con la URL definitiva de Render puedes hacerlo de una sola vez: `.\ACTUALIZAR-APK.ps1 -ApiUrl https://sica-s84e.onrender.com` (actualiza `.env.mobile`, recompila, genera el APK y lo copia a `backend/public`). Luego haz commit del APK y push para que la web lo sirva.
- Para publicar en Google Play se necesita un APK/AAB firmado y una cuenta de desarrollador; el APK de depuración sirve para instalar y probar en un teléfono.

## Solución de problemas

- **El puerto 4000 está ocupado**: cambia `PORT` en `backend/.env` y el `target` del proxy en `frontend/vite.config.js`.
- **La base quedó inconsistente**: ejecuta `npm run db:setup` para recrear el esquema y los datos demo.
- **No aparece `backend/.env`**: cópialo desde `backend/.env.example` o vuelve a ejecutar `npm run db:setup`.
- **Cambios en `schema.prisma`**: ejecuta `npm --prefix backend run db:push` y reinicia el backend.

