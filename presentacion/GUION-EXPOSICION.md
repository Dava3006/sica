# GUION DE EXPOSICIÓN — SICA
### Sistema Integrado de Cuidados Animales

> **Duración sugerida:** 15 a 20 minutos de exposición + 5 minutos de demo + preguntas.
> **Archivo de diapositivas:** `presentacion/SICA-Presentacion.pptx` (12 diapositivas, con notas del expositor incluidas).
> **Demo en vivo:** https://alternatives-implies-give-dated.trycloudflare.com

---

## ANTES DE EMPEZAR — Checklist

Marca todo esto antes de pasar al frente:

- [ ] La PC está **enchufada** y configurada para **no suspenderse** (Configuración → Sistema → Inicio/apagado → Suspensión: Nunca).
- [ ] El backend está corriendo: `node src/index.js` dentro de `backend`.
- [ ] El túnel de Cloudflare está corriendo (`cloudflared`).
- [ ] Verificaste que el link responde: abrir `/api/health` y debe devolver `{"status":"ok"}`.
- [ ] La presentación está abierta en **modo presentador** (para ver tus notas).
- [ ] El celular tiene la app instalada **o** el APK descargado, con batería.
- [ ] Tienes las contraseñas demo a la mano (están en la diapositiva 11).
- [ ] Cerraste pestañas y programas que consuman internet, para que el túnel vaya fluido.

**Si el link no responde antes de exponer:** pídeme reiniciar el túnel. Tarda menos de un minuto, pero **la URL puede cambiar**; si cambia, hay que anotar la nueva y (opcional) reconstruir el APK.

---

# DIAPOSITIVA 1 — Portada

**Título:** SICA · Sistema Integrado de Cuidados Animales
**Subtítulo:** Gestión veterinaria, adopciones y cuidado animal en web y aplicación Android.

### Qué decir

> «Buenos días. Voy a presentar **SICA**, el Sistema Integrado de Cuidados Animales. Es una plataforma **full-stack** que construí para gestionar una clínica veterinaria y su programa de adopciones.
>
> La exposición tiene tres partes. Primero, **qué es SICA y qué problema resuelve**. Segundo, **cómo está construido**: la página web, la aplicación Android, la base de datos, la API y el código. Tercero, una **demostración en vivo** desde la web y desde el celular.
>
> Todo lo que van a ver está funcionando ahora mismo en internet, con HTTPS, y la app Android se puede descargar desde la misma página.»

**Consejo:** no leas la diapositiva. Es solo el marco visual.

---

# DIAPOSITIVA 2 — ¿Qué es SICA y qué problema resuelve?

### Qué decir

> «Una clínica veterinaria maneja mucha información: historiales, citas, vacunas, inventario, adopciones. Normalmente esa información está **repartida entre papel, hojas de cálculo y mensajes de WhatsApp**. Eso genera cuatro problemas concretos:
>
> 1. **Historiales incompletos o perdidos**, porque cada veterinario anota en su cuaderno.
> 2. **Citas cruzadas**: dos personas atendidas a la misma hora, o pacientes que no llegan y nadie se entera.
> 3. **Adopciones sin seguimiento**: no se sabe quién solicitó, en qué estado está, ni qué pasó después.
> 4. **Inventario sin control**: medicamentos vencidos o stock en cero sin aviso.
>
> SICA resuelve esto con **una sola plataforma**, donde la información se captura una vez y se reutiliza en todos los módulos, respetando **el rol de cada usuario**.
>
> Los módulos son ocho: **dashboard, mascotas y tutores, citas y calendario, historial clínico, adopciones, mensajería, inventario, y usuarios y roles**.
>
> El dashboard no es el mismo para todos: un tutor ve sus mascotas y sus citas; un veterinario ve su agenda y sus pacientes; recepción y administración ven la operación completa.»

**Si preguntan “¿por qué no usaron Excel?”:** porque Excel no tiene roles, no valida datos, no relaciona tablas y no se puede usar como app móvil con API.

---

# DIAPOSITIVA 3 — Arquitectura

**Idea clave:** tres capas, dos clientes, una sola API.

### Qué decir

> «La arquitectura tiene **tres capas**.
>
> Arriba, los **clientes**: la página web hecha en **React** y la **app Android** hecha con **Capacitor**. Son dos clientes distintos, pero consumen **exactamente la misma API**. Eso es importante: no dupliqué la lógica.
>
> En el medio, la **API REST** con **Node.js y Express**. Recibe la petición, valida los datos con **Zod**, verifica el token **JWT**, aplica las reglas de rol y usa **Prisma** para hablar con la base de datos.
>
> Abajo, la **base de datos**: **SQLite** en desarrollo y **PostgreSQL** en producción. El esquema es el mismo; solo cambia el motor.
>
> La comunicación es por **HTTPS en formato JSON**. Los clientes mandan un token en el header `Authorization: Bearer ...`.
>
> Y un detalle de despliegue: en producción, **Express sirve el frontend compilado y la API en el mismo dominio**. Eso da **un solo link HTTPS** para todo y evita problemas de CORS.»

**Palabras técnicas que conviene decir bien:**
- **API REST:** interfaz donde cada recurso tiene su URL y se usan métodos HTTP (GET, POST, PUT, DELETE).
- **ORM:** capa que traduce objetos de JavaScript a SQL.
- **JWT:** token firmado que prueba quién eres.
- **CORS:** regla del navegador sobre peticiones entre dominios distintos.

---

# DIAPOSITIVA 4 — Stack utilizado y por qué

### Qué decir (por bloques)

> «Este es el stack completo. Lo explico por capas.
>
> **Frontend:** React 18 con Vite. React permite construir la interfaz por componentes reutilizables; Vite compila y recarga muy rápido en desarrollo. **React Router 6** maneja las rutas como `/mascotas` o `/citas` sin recargar la página. **Tailwind CSS 3** da un diseño responsive, que se adapta a celular y escritorio. **Axios** centraliza las llamadas a la API y agrega el token automáticamente. **Recharts** se usa para las gráficas del dashboard y **lucide-react** para los iconos.
>
> **Backend:** **Node.js con Express 4**. Express define las rutas y los middlewares. **Prisma 5** es el ORM y genera un cliente tipado. **Zod** valida los datos de entrada. **jsonwebtoken** firma y verifica la sesión. **bcryptjs** cifra las contraseñas.
>
> **Base de datos:** **SQLite** en desarrollo porque es un solo archivo y no requiere instalar un servidor; **PostgreSQL** en producción porque es robusto, gratuito en Render y **persiste** los datos.
>
> **Móvil:** **Capacitor 8** con **Android SDK 36**, compilado con **Gradle 8.14** y **JDK 21**.
>
> **Despliegue:** **Render** para el HTTPS permanente, **cloudflared** para el link temporal de la demo y **Git** para versionar el código.»

**Si preguntan “¿por qué tantas tecnologías?”:** cada una resuelve un problema puntual; no se instaló nada que no se use.

---

# DIAPOSITIVA 5 — Base de datos: 12 tablas

**Esta es la diapositiva más técnica. Ve despacio.**

### Qué decir

> «La base de datos tiene **12 tablas**. La tabla central es **User**: nombre, email único, hash de contraseña, rol, teléfono y estado activo.
>
> Cuando el usuario es **tutor**, tiene una ficha en **Owner** con dirección y notas. Un **Owner tiene muchas mascotas**, y cada mascota pertenece a un Owner.
>
> **Pet** guarda especie, raza, sexo, fecha de nacimiento, peso, microchip, foto y estado: activo, en adopción, adoptado o fallecido.
>
> De una mascota cuelgan:
> - **Appointment**: la cita, con fecha, tipo, motivo y estado (pendiente, confirmada, atendida, cancelada), más el veterinario asignado.
> - **ClinicalRecord**: la consulta con diagnóstico, tratamiento, receta y peso.
> - **Vaccination**: vacuna, lote y próxima dosis.
>
> **Adoption** es la publicación de una mascota para adopción. Solo puede haber **una por mascota**, por eso `petId` es `unique`. **AdoptionRequest** guarda cada solicitud con los datos del solicitante y su estado.
>
> **Conversation** une un tutor con un veterinario, con una bandera de emergencia. La combinación tutor + veterinario + emergencia es única para no duplicar chats. **Message** guarda texto, audio, llamadas, si es emergencia y la fecha de lectura.
>
> **InventoryItem** guarda medicamentos e insumos con stock, mínimo, precio y vencimiento. **StockMovement** registra cada entrada, salida o ajuste y quién lo hizo.»

### Claves y relaciones (columna derecha)

> «Todas las claves primarias son **`cuid` generados por Prisma**: son strings únicos, no números autoincrementales, lo que facilita migrar entre bases.
>
> Las claves foráneas usan **Cascade** cuando el hijo no tiene sentido sin el padre, y **SetNull** cuando queremos conservar el historial. Por ejemplo: si se elimina una mascota, se eliminan sus citas; pero si se elimina un veterinario, la cita queda con `veterinarianId` nulo para no perder el registro.
>
> Hay restricciones `unique` en el email, en el `petId` de adopción y en la conversación.
>
> **Desarrollo vs. producción:** en local uso `backend/prisma/dev.db` con SQLite; en producción, PostgreSQL en Render. Un script lee `schema.prisma` y genera `schema.deploy.prisma` cambiando solo el provider, así no mantengo dos modelos a mano.
>
> **Preparación de datos:** `prisma db push` crea las tablas; `seed.js` carga datos demo realistas; `seed-if-empty.js` crea el administrador **solo si la base está vacía**, para no duplicarlo en cada despliegue.»

**Si preguntan “¿por qué 12 tablas y no menos?”:** porque cada concepto tiene su ciclo de vida. Mezclar citas con historial o inventario con movimientos generaría datos duplicados y difíciles de consultar.

---

# DIAPOSITIVA 6 — API REST y seguridad

### Qué decir (izquierda: endpoints)

> «La API está dividida por recursos, un router por archivo en `backend/src/routes`. Los recursos son: **autenticación** (`/api/auth`), **usuarios** (`/api/users`), **tutores** (`/api/owners`), **mascotas** (`/api/pets`), **citas** (`/api/appointments`), **historial** (`/api/clinical-records`), **vacunas** (`/api/vaccinations`), **adopciones** (`/api/adoptions`), **mensajería** (`/api/messages`), **inventario** (`/api/inventory`) y **dashboard** (`/api/dashboard`).
>
> Las únicas rutas públicas son **login, register y `/api/health`**. Todo lo demás exige token.»

### Qué decir (derecha: flujo de autenticación)

> «El login funciona así:
>
> 1. El usuario envía email y contraseña a `/api/auth/login`.
> 2. El backend busca el usuario y compara la contraseña con **bcrypt**.
> 3. Si coincide, firma un **JWT** con el id y el rol, válido **12 horas**.
> 4. El frontend guarda el token y lo envía en cada petición como `Bearer`.
> 5. El middleware **`requireAuth`** verifica la firma y que el usuario siga **activo**.
> 6. **`requireRole`** y **`scope.js`** limitan el acceso: no basta con ocultar botones, el backend vuelve a validar.»

### Matriz de roles

> «**ADMIN** ve todo el sistema y gestiona usuarios. **VETERINARIO** ve sus citas, sus pacientes y el historial que él registra. **RECEPCIÓN** gestiona agenda y operación. **TUTOR** solo ve sus mascotas, sus citas y sus solicitudes.»

### Códigos de error (si preguntan)

- **400** → datos inválidos (Zod).
- **401** → no autenticado o token vencido.
- **403** → autenticado pero sin permiso.
- **404** → no encontrado.
- **409** → duplicado (por ejemplo, email ya registrado).
- Las contraseñas **nunca** se devuelven: la función `publicUser` elimina `passwordHash` antes de responder.

---

# DIAPOSITIVA 7 — Registro con 3 roles (cambio implementado)

**Este es el cambio que pediste expresamente. Dedícale tiempo.**

### Qué decir

> «En la pantalla de inicio de sesión agregué **dos pestañas**: “Iniciar sesión” y “Crear cuenta”. Al crear cuenta se eligen **solo tres perfiles**:
>
> - **Tutor** → además de la cuenta, se crea su ficha de **Owner**.
> - **Veterinario** → acceso clínico.
> - **Recepción** → agenda y gestión.
>
> El **Administrador no aparece** en el registro, pero **no se eliminó**: sigue existiendo y se asigna desde el módulo **Usuarios y roles** por un administrador existente. Eso evita que cualquiera se cree una cuenta con permisos totales.»

### Flujo del backend (`POST /api/auth/register`)

> «El backend hace seis pasos:
>
> 1. **Zod** valida nombre, email, contraseña y rol.
> 2. El rol se compara contra una **lista blanca**: TUTOR, VETERINARIO o RECEPCION. Si alguien manda ADMIN, responde **400**.
> 3. Si el email ya existe, responde **409**.
> 4. **bcrypt** cifra la contraseña con **10 rondas**.
> 5. Prisma crea el **User** y, si es TUTOR, crea su **Owner** en la misma operación.
> 6. Devuelve el **token JWT** y el usuario: la cuenta queda con **sesión iniciada** automáticamente.»

### Pruebas realizadas

> «Probé los cuatro casos: **tutor → 201 con Owner creado**, **veterinario → 201**, **admin → 400**, **correo duplicado → 409**. Y verifiqué que después se puede iniciar sesión normalmente.»

**Si preguntan “¿no es inseguro que cualquiera se registre como veterinario?”:** es una decisión de alcance para la exposición. En producción se agregaría verificación de colegiatura y aprobación por un administrador; además, el admin puede desactivar cuentas desde Usuarios.

---

# DIAPOSITIVA 8 — Flujos principales

### Qué decir

> «Además del registro, el sistema tiene flujos completos.
>
> **Citas:** el tutor solicita y queda **PENDIENTE**; recepción o el veterinario confirman; al atenderse pasa a **ATENDIDA**; el tutor solo puede cancelar las suyas. El calendario tiene vista mensual filtrada por rol.
>
> **Historial clínico:** el veterinario registra motivo, diagnóstico, tratamiento, receta, peso y notas. También registra **vacunas con lote y próxima dosis**. El tutor **solo lee** el historial de sus mascotas; no puede editarlo.
>
> **Adopciones:** se publica una mascota; cualquier usuario autenticado puede enviar una solicitud; administración o recepción la aprueba o rechaza. Al aprobar, **la mascota pasa automáticamente a ADOPTADO** y la publicación también.
>
> **Mensajería:** chat directo tutor ↔ veterinario con texto, emojis y **audios grabados** (máximo 90 segundos). Hay un **canal de emergencias** separado que pide confirmación antes de enviar. Las llamadas se coordinan con estados SOLICITADA, ACEPTADA y FINALIZADA, con un enlace `tel:` como respaldo.
>
> **Inventario y dashboard:** stock mínimo, entradas y salidas, alertas de vencimiento. El dashboard calcula métricas y gráficos **distintos para cada rol**.»

**Si preguntan por los audios:** se graban en el navegador con `MediaRecorder`, se convierten a base64 y se guardan como texto en la base. Es simple y funciona, aunque para producción convendría almacenamiento de archivos.

---

# DIAPOSITIVA 9 — App móvil Android

### Qué decir

> «La app **no es una reescritura nativa**. Es la **misma aplicación React empaquetada con Capacitor**. Fue una decisión de tiempo y consistencia: **un solo código** mantiene la web y el celular sincronizados.
>
> El proceso tiene cuatro pasos:
>
> 1. **React** se compila con Vite en modo móvil. Ese build usa `VITE_API_URL`, que apunta a la URL HTTPS de la API.
> 2. **Capacitor** copia ese build dentro del proyecto Android nativo.
> 3. **WebView**: Android abre la app en una vista web que ejecuta el mismo HTML, CSS y JavaScript.
> 4. **API**: la app llama a la misma API por HTTPS.
>
> Los datos técnicos: paquete **`com.sica.app`**, nombre **SICA**, versión **1.0**, Android mínimo **7.0 (API 24)**, compilado con **SDK 36, Gradle 8.14 y JDK 21**, y pesa alrededor de **8 MB**.
>
> El icono y la pantalla de inicio se generaron desde el logo con `capacitor-assets`.
>
> La app **exige HTTPS** y declara el permiso de Internet. Este APK es de **depuración**, firmado con la clave de debug: sirve para instalar y probar. Para Google Play habría que firmarlo con una clave de producción y subir un **AAB**.
>
> El APK se descarga desde la misma web, con el botón **Descargar APK**. Si cambia la URL del servidor, se edita `.env.mobile`, se ejecuta `mobile:sync` y se vuelve a compilar.»

### Comandos de compilación (por si preguntan)

```bash
npm run mobile:sync   # compila React y sincroniza Android
npm run mobile:apk    # gradlew assembleDebug
# APK resultante:
# android/app/build/outputs/apk/debug/app-debug.apk
```

---

# DIAPOSITIVA 10 — Publicación: HTTPS ahora y despliegue permanente

### Qué decir

> «Ahora mismo la demo funciona con un **túnel de Cloudflare**. `cloudflared` abre una conexión desde mi computadora hacia `trycloudflare.com` y le asigna una **URL HTTPS**. El backend Express sigue corriendo en `localhost:4000` y sirve tanto la API como el frontend compilado. La demo usa una base **separada**, `demo-tunnel.db`, para no exponer la base de desarrollo.
>
> **Ventaja:** no requiere cuenta ni configuración y da HTTPS real.
> **Desventaja:** es **temporal**. Depende de que la PC esté encendida, conectada y con Node y cloudflared activos. Si se apaga o se suspende, el link deja de responder. Al reiniciarlo, Cloudflare **puede asignar una URL distinta**.
>
> Para un link **permanente**, el proyecto ya incluye **`render.yaml`**, un Blueprint de Render. Render crea un servicio web y una base **PostgreSQL**, ejecuta el build y publica con HTTPS automático. El build instala dependencias, genera el esquema PostgreSQL, crea el administrador si la base está vacía y compila React. El start levanta Express, que sirve la API y el frontend en el mismo dominio.
>
> **Sobre GitHub:** para la exposición **no hace falta**. El link del túnel y el APK ya funcionan. GitHub solo se necesita si queremos que Render tome el código y nos dé una URL fija.»

**Frase textual para responder “¿GitHub es necesario?”:**

> «No. GitHub es solo el almacén del código para que Render lo despliegue. Para exponer hoy no lo necesito: ya tengo la web y la app funcionando por HTTPS. Lo usaría únicamente si quiero un link permanente.»

---

# DIAPOSITIVA 11 — Demo y conclusiones

### Orden sugerido para la demo (6 pasos)

1. **Abrir el link** y mostrar el login con las dos pestañas.
2. **Entrar como admin** y recorrer el dashboard.
3. **Abrir “Crear cuenta”** y registrar un tutor: mostrar que solo hay 3 roles y que el admin no aparece.
4. Con ese tutor, **crear una mascota** y **solicitar una cita**.
5. **Entrar como veterinario** y atender la cita.
6. **Descargar el APK** desde la web y mostrarlo en el celular.

### Cuentas demo

| Rol | Correo | Clave |
|---|---|---|
| Administrador | `admin@sica.com` | `Sica-w4qnjo9s` |
| Veterinario | `vet@sica.com` | `vet123` |
| Recepción | `recepcion@sica.com` | `recepcion123` |
| Tutor | `tutor@sica.com` | `tutor123` |

### Qué decir al cerrar

> «Los logros son: un sistema **full-stack** con autenticación y roles reales en el backend, una base de datos bien modelada, una web responsive y una **app Android que reutiliza el mismo código**. También logramos **HTTPS** y un **APK instalable**.
>
> Las limitaciones son honestas: el registro de personal es público, no hay verificación de correo, el APK es de depuración y el link de la demo es temporal.
>
> Los siguientes pasos serían: aprobación de cuentas de personal, verificación por correo, firma para Google Play, **backups** de la base y un despliegue permanente en Render.»

---

# DIAPOSITIVA 12 — Preguntas frecuentes (defensa)

| Pregunta | Respuesta corta |
|---|---|
| ¿Por qué SQLite y PostgreSQL? | SQLite para desarrollo sin instalación; PostgreSQL en producción por persistencia y concurrencia. El esquema es el mismo. |
| ¿Por qué Prisma? | Modelo declarativo, cliente tipado, relaciones y `db push`; menos SQL repetitivo y menos errores. |
| ¿Por qué JWT y no sesiones? | La API es stateless y la consumen web y app; el token viaja en `Bearer` y expira en 12 h. |
| ¿Cómo se protegen las contraseñas? | bcrypt con 10 rondas; nunca se guarda ni se devuelve la contraseña en texto plano. |
| ¿Por qué Capacitor? | Reutiliza el 100 % del frontend y genera un APK real; una app nativa duplicaría el trabajo. |
| ¿La app funciona sin internet? | La interfaz abre, pero los datos requieren la API. No hay sincronización offline. |
| ¿Qué pasa si cae el túnel? | El link deja de responder; se reinicia cloudflared y puede cambiar la URL. Para producción, Render. |
| ¿Escala para una clínica? | Sí para una clínica mediana; el siguiente paso sería PostgreSQL gestionado, índices y backups. |

---

# ANEXO A — Respuestas puntuales que te pueden preguntar

### «¿Qué usaste para la página web?»
React 18 + Vite, React Router 6, Tailwind CSS 3, Axios, Recharts y lucide-react. El diseño es responsive y consume la API por HTTPS.

### «¿Qué usaste para la app?»
Capacitor 8 sobre el mismo build de React. Android SDK 36, Gradle 8.14, JDK 21. Genera un APK de ~8 MB, paquete `com.sica.app`, Android 7+.

### «¿Qué base de datos usaste?»
SQLite en desarrollo (`dev.db`) y PostgreSQL en producción. 12 tablas, claves `cuid`, relaciones con Cascade y SetNull, y restricciones `unique`.

### «¿Qué hiciste para la API?»
Node.js + Express con routers por recurso, validación con Zod, autenticación JWT de 12 h, contraseñas con bcrypt, autorización por rol (`requireRole`) y filtrado de consultas por alcance (`scope.js`). Prisma como ORM.

### «¿Cómo está organizado el código?»
```
SICA/
├── backend/          API Express + Prisma
│   ├── prisma/       schema.prisma, migraciones, seeds, dev.db
│   ├── public/       SICA-android.apk (se sirve en /SICA-android.apk)
│   └── src/
│       ├── routes/   un router por recurso
│       ├── middleware/ auth.js (JWT + roles), errores
│       └── lib/      scope.js, helpers
├── frontend/         React + Vite
│   ├── src/pages/    Login, Dashboard, Mascotas, Citas, etc.
│   ├── src/components/ Layout, tablas, modales
│   └── android/      proyecto Capacitor
├── presentacion/     PPTX + este guion
└── render.yaml       Blueprint de despliegue
```

### «¿Cómo se relacionan las tablas?» (versión de 20 segundos)
> «User 1→1 Owner 1→N Pet. Pet 1→N Appointment, ClinicalRecord, Vaccination. Pet 1→1 Adoption 1→N AdoptionRequest. User(tutor) + User(vet) → Conversation 1→N Message. InventoryItem 1→N StockMovement.»

---

# ANEXO B — El link y el celular (lo que preguntaste)

### ¿Debo pedirte que abras la página?
**No.** La página ya está publicada en internet. Tú, el jurado o cualquier persona con el link puede abrirla desde su propio celular o computadora, sin pedirme nada. Yo solo intervengo si el túnel se cae y hay que reiniciarlo.

### ¿Por qué funcionó en tu celular?
Porque el link es una **URL HTTPS pública** creada por el túnel de Cloudflare. Tu celular entra por internet, igual que entraría a Google. No depende de estar en la misma red Wi-Fi ni de que yo haga algo en ese momento.

### ¿Qué pasa si el link deja de funcionar?
El túnel vive mientras estén activos:
1. La PC encendida y sin suspenderse.
2. El proceso del **backend** (`node src/index.js`).
3. El proceso de **cloudflared**.

Si algo de eso se detiene, el link muere. Para recuperarlo, pídeme **“reinicia el túnel”**. Ojo: Cloudflare puede darte una **URL nueva**, y entonces hay que actualizar el link en la presentación y, si quieres, recompilar el APK.

### ¿Cómo evito que se caiga durante la exposición?
- Deja la PC **enchufada**.
- Configura la suspensión en **Nunca**.
- No cierres las ventanas de Node ni de cloudflared.
- No cambies de red Wi-Fi.
- Prueba el link 10 minutos antes de exponer.

### ¿GitHub es necesario?
**No, para exponer no.** GitHub sirve para que Render tome el código y publique un link **permanente**. Sin GitHub puedes exponer perfectamente con el túnel actual. Si más adelante quieres el link fijo, se hace el push y se conecta Render con el Blueprint; pero no es requisito para la nota ni para la demo.

---

# ANEXO C — Si algo falla durante la demo

| Síntoma | Causa probable | Solución rápida |
|---|---|---|
| El link no carga | Túnel o backend detenido | Pedir “reinicia el túnel”; verificar `/api/health`. |
| Error 401 | Token vencido (12 h) | Cerrar sesión y volver a entrar. |
| Error 403 | Rol sin permiso | Es correcto: entrar con el rol adecuado. |
| “No se pudo conectar” en la app | La API no responde o el APK apunta a una URL vieja | Verificar el link; si cambió, recompilar el APK. |
| La web carga pero sin datos | Backend caído o base vacía | Reiniciar backend; verificar la base demo. |
| El celular no instala el APK | “Orígenes desconocidos” bloqueado | Permitir instalar apps de origen desconocido para el navegador o el gestor de archivos. |

---

# ANEXO D — Cierre de 30 segundos (si te queda poco tiempo)

> «SICA es una plataforma full-stack para clínicas veterinarias: web en React, app Android con Capacitor, API en Node.js y Express, base de datos SQLite/PostgreSQL modelada con Prisma, autenticación JWT y permisos por rol. Está funcionando por HTTPS y la app se descarga desde la misma web. El código está versionado con Git y el despliegue permanente está preparado con Render. Gracias.»

---

## Archivos del proyecto

| Archivo | Qué es |
|---|---|
| `presentacion/SICA-Presentacion.pptx` | Presentación de 12 diapositivas con notas del expositor. |
| `presentacion/GUION-EXPOSICION.md` | Este guion completo. |
| `presentacion/generar-presentacion.mjs` | Script que regenera el PPTX si cambias contenido. |
| `README.md` | Documentación técnica del proyecto. |
| `render.yaml` | Configuración de despliegue en Render. |

**Para regenerar la presentación después de editar el script:**

```bash
node presentacion/generar-presentacion.mjs
```
