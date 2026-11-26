# 13 · Tutores

**Archivo de referencia:** `screens/13-tutores.html`
**Rol:** recepción / administrador
**Objetivo:** directorio de tutores con contacto, mascotas vinculadas y actividad.

---

## Prompt para Stitch

```text
Diseña la pantalla "Tutores" de SICA. Escritorio 1440x1050, sidebar y topbar.

SIDEBAR
- Dashboard, Mascotas, Tutores (activo), Citas, Calendario, Historial clínico,
  Adopciones, Consejos, Inventario, Usuarios y roles.

TOPBAR
- Breadcrumb "Gestión / Tutores".
- Buscador, notificaciones, ayuda, avatar.

ENCABEZADO
- Eyebrow "GESTIÓN".
- Título "Tutores" y subtítulo "6 tutores registrados · 7 mascotas con tutor ·
  1 cuenta vinculada".
- Acciones: botón outline "Exportar" y botón primario "+ Nuevo tutor".

FRANJA DE 4 KPIs
- Tutores: 6 · icono person · teal.
- Con cuenta activa: 1 · icono verified_user · verde.
- Mascotas vinculadas: 7 · icono pets · navy.
- Adopciones: 1 · icono volunteer_activism · purple.

FILTROS
- Buscador "Buscar por nombre, documento…".
- Select "Ordenar: recientes" (Nombre A-Z, Más mascotas).
- Chip de filtro "Con cuenta" / "Sin cuenta" opcional.

TABLA "Directorio de tutores" (6 filas)
Columnas: Tutor (avatar + nombre + DNI), Contacto (teléfono + correo), Dirección,
Mascotas (emojis + conteo), Cuenta (Activa / Sin cuenta), Acciones ("Ver ficha").
Filas:
1. María Fernández · DNI 45872133 · +51 987 112 233 ·
   maria.fernandez@email.com · Av. Los Cedros 245, San Isidro · 🐶 Luna, 🐱 Milo · 2 ·
   Cuenta Activa (verde). Fila resaltada en teal suave.
2. Jorge Salazar · DNI 40219875 · +51 955 887 441 · jorge.salazar@email.com ·
   Calle Las Begonias 812, Miraflores · 🐕 Rocky · 1 · Sin cuenta.
3. Camila Rojas · DNI 73451209 · +51 912 334 556 · camila.rojas@email.com ·
   Jr. Amazonas 120, Cercado · 🐰 Canela · 1 · Sin cuenta.
4. Andrés Paredes · DNI 28567431 · +51 999 120 340 · andres.paredes@email.com ·
   Av. Arequipa 1890, Lince · 🦜 Coco · 1 · Sin cuenta.
5. Valentina Cruz · DNI 75643210 · +51 934 220 118 · valentina.cruz@email.com ·
   Calle Los Álamos 55, Surco · 🐠 Burbuja · 1 · Sin cuenta.
6. Diego Herrera · DNI 46781235 · +51 981 445 772 · diego.herrera@email.com ·
   Av. Universitaria 3400, Los Olivos · 🐶 Toby · 1 · Sin cuenta.

PIE DE TABLA
- "6 registros · 1 con acceso al portal" y controles de paginación.

COLUMNA DERECHA (4/12)
- "Ficha rápida" de María Fernández: avatar, nombre, DNI, contacto, dirección,
  badge Tutora, nota interna "Tutora frecuente. Prefiere recordatorios por WhatsApp.",
  mascotas vinculadas Luna y Milo, tarjeta "Adopción de Mango" aprobada el 18 de
  noviembre y botones "Editar" + "Mensaje".
- "Actividad reciente": 3 ítems:
  "Cita de Luna confirmada" (hoy 08:12 · Control anual),
  "Mensaje al Dr. Mendoza" (hoy 08:40 · Seguimiento de Luna),
  "Solicitud de adopción aprobada" (18 nov · Mango).
- Nota navy: "Como tutora, María solo puede ver y editar sus propias mascotas, citas
  e historial. El alcance se valida en el backend."

ESTILO
Tabla clara y densa, avatares por rol, emojis de mascotas en pills pequeñas, badges
Activa/Sin cuenta. Fondo blanco, Inter, radios de 16 px. Un solo botón primario teal.
Todo en español.
```

---

## Datos clave

- **6 tutores**, **7 mascotas vinculadas**, **1 con cuenta activa** (María Fernández).
- María tiene **Luna** y **Milo**; el resto tiene una mascota.
- 1 adopción asociada: **Mango** (familia Fernández).

## Checklist

- [ ] La tabla permite comparar tutores de un vistazo.
- [ ] Se distingue quién tiene cuenta activa.
- [ ] Las mascotas vinculadas se reconocen por emoji y conteo.
- [ ] La ficha rápida y la actividad están alineadas con la tabla.
- [ ] La nota de permisos aclara el alcance del rol.
