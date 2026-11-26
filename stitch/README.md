# SICA · Stitch UI Kit

Carpeta de **diseño estático** de SICA (Sistema Integrado de Cuidados Animales), creada con la información y los datos de demostración del proyecto original. Sirve como referencia visual y como base para generar o iterar pantallas en **Google Stitch**.

> El proyecto original (`frontend/`, `backend/` y archivos de la raíz) **no fue modificado ni eliminado**. Todo lo nuevo vive únicamente dentro de `stitch/`.

---

## Cómo abrirlo

No requiere instalación, build ni servidor.

1. Abre `stitch/index.html` en el navegador.
2. Desde la galería entra a cualquiera de las 13 pantallas.
3. Dentro de cada pantalla, usa el menú lateral para navegar al resto.

> Las pantallas cargan **Tailwind CSS Play CDN**, Google Fonts (Inter) y Material Symbols Rounded. Necesitas conexión a internet la primera vez. Para fuentes e iconos con caché, usa un navegador moderno (Chrome, Edge, Firefox o Safari).

### Cuentas de demostración

| Rol | Correo | Contraseña |
| --- | --- | --- |
| Administrador | `admin@sica.com` | `admin123` |
| Veterinario | `vet@sica.com` | `vet123` |
| Recepción | `recepcion@sica.com` | `recepcion123` |
| Tutor | `tutor@sica.com` | `tutor123` |

El login es visual: el botón **Iniciar sesión** lleva al dashboard de administración.

---

## Qué contiene

```text
stitch/
├─ index.html                  Galería, guía de uso y design system
├─ README.md                   Este archivo
├─ DESIGN.md                   Tokens y reglas del sistema de diseño
├─ assets/
│  ├─ stitch.css               Componentes compartidos (sidebar, cards, tablas, etc.)
│  ├─ tailwind.config.js       Paleta SICA y extensiones de Tailwind
│  └─ logo.png                 Logo de SICA
├─ screens/                    13 pantallas HTML navegables
│  ├─ 01-login.html
│  ├─ 02-dashboard-admin.html
│  ├─ 03-dashboard-tutor.html
│  ├─ 04-mascotas.html
│  ├─ 05-citas.html
│  ├─ 06-calendario.html
│  ├─ 07-historial.html
│  ├─ 08-adopciones.html
│  ├─ 09-consejos.html
│  ├─ 10-mensajes.html
│  ├─ 11-inventario.html
│  ├─ 12-usuarios.html
│  └─ 13-tutores.html
├─ prompts/                    Briefs listos para pegar en Google Stitch
│  ├─ 00-global.md
│  └─ 01-login.md … 13-tutores.md
└─ data/
   └─ demo-data.json           Datos de demostración en formato JSON
```

### Las 13 pantallas

| # | Pantalla | Rol principal | Contenido clave |
| --- | --- | --- | --- |
| 01 | Iniciar sesión | Todos | Acceso, cuentas demo, panel de marca |
| 02 | Dashboard administración | Administrador | KPIs, atenciones por semana, agenda, stock crítico |
| 03 | Mi panel · tutora | Tutor | Sus mascotas, próximas citas, vacunas y solicitud de adopción |
| 04 | Mascotas | Clínica / Recepción | Directorio de 11 pacientes, filtros, ficha rápida |
| 05 | Citas | Clínica / Recepción | Agenda del día, estados, disponibilidad de veterinarios |
| 06 | Calendario | Clínica | Vista mensual de noviembre 2026 y detalle del día |
| 07 | Historial clínico | Veterinario | Consultas, diagnóstico, tratamiento, vacunas y peso |
| 08 | Adopciones | Todos | Mascotas publicadas, solicitudes y seguimiento |
| 09 | Consejos de cuidado | Todos | Guías por especie, señales de urgencia y checklist |
| 10 | Mensajes | Tutor / Veterinario | Chat, conversación de emergencia y llamada |
| 11 | Inventario | Administrador / Recepción | Stock, mínimos, vencimientos y movimientos |
| 12 | Usuarios y roles | Administrador | Cuentas, permisos e invitación |
| 13 | Tutores | Recepción / Administrador | Directorio de tutores, contacto y mascotas |

---

## Datos de demostración

Los datos provienen de `backend/prisma/seed.js` y se resumen en `data/demo-data.json`:

- **11 mascotas**: Luna, Milo, Rocky, Coco, Burbuja, Toby, Canela, Kira, Nube, Simón y Mango.
- **6 tutores** con sus mascotas y datos de contacto.
- **14 citas** de agenda (hoy, próximas, atendidas y una cancelada).
- **Historial clínico** con diagnósticos, tratamientos y recetas.
- **Vacunas** con lote, fecha de aplicación y próxima dosis.
- **4 adopciones**: Kira en proceso, Nube y Simón disponibles, Mango adoptado.
- **Mensajería** con conversación de seguimiento y canal de emergencia.
- **12 ítems de inventario**, con 6 bajo el mínimo y 1 agotado.
- **Consejos de cuidado** por especie y categoría.

La fecha de referencia de los mockups es **lunes 23 de noviembre de 2026**.

---

## Cómo usarlo con Google Stitch

1. Abre [stitch.withgoogle.com](https://stitch.withgoogle.com) y crea un proyecto.
2. Pega el contenido de `prompts/00-global.md` como contexto o primer mensaje.
3. Genera una pantalla a la vez usando el prompt correspondiente en `prompts/`.
4. Compara el resultado con el HTML de referencia en `screens/`.
5. Ajusta colores, tipografía y espaciados con `DESIGN.md` y `assets/tailwind.config.js`.
6. Descarga o exporta el diseño y úsalo como guía para implementar en React.

> Stitch genera propuestas de UI; estos HTML son la referencia de contenido, jerarquía y estados. Si un resultado de Stitch difiere, prioriza la estructura y los datos de esta carpeta.

---

## Notas técnicas

- **Sin build step**: todo es HTML + CSS + Tailwind Play CDN.
- **Sin dependencias locales**: no hay `node_modules` ni frameworks.
- **Navegación**: enlaces relativos entre `screens/`, `index.html`, `prompts/` y `data/`.
- **Responsive**: las pantallas están pensadas para escritorio (1280 px o más) y conservan una versión usable en tablet.
- **Datos sensibles**: los correos, teléfonos y documentos son ficticios y provienen del seed de demostración.
- **Accesibilidad**: contraste alto en textos principales, foco visible en formularios, iconos acompañados de texto en navegación.

---

## Relación con el proyecto original

- No se editó `frontend/`, `backend/`, `docker-compose` ni el README raíz.
- La paleta y la tipografía se tomaron de `frontend/tailwind.config.js`.
- Los módulos y roles se tomaron del README del proyecto y del `schema.prisma`.
- Los datos se tomaron de `backend/prisma/seed.js`.
- Esta carpeta es una **copia de diseño**, no la aplicación funcional.

Para levantar la aplicación real, consulta el `README.md` de la raíz del repositorio.
