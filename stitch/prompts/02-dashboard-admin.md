# 02 · Dashboard administración

**Archivo de referencia:** `screens/02-dashboard-admin.html`
**Rol:** administrador
**Objetivo:** resumen operativo del día con KPIs, agenda, stock crítico y solicitudes.

---

## Prompt para Stitch

```text
Diseña el dashboard principal de SICA para el rol Administrador. Escritorio 1440x1000.
Incluye sidebar oscuro de 248 px, topbar blanca de 64 px y contenido sobre #F5F7FB.

SIDEBAR
- Degradado #122842 → #1B3A5C → #122842. Logo SICA arriba.
- Grupos: PRINCIPAL (Dashboard activo, Mascotas, Tutores, Citas, Calendario,
  Historial clínico), COMUNIDAD (Adopciones, Consejos de cuidado),
  OPERACIONES (Inventario), ADMINISTRACIÓN (Usuarios y roles).
- Pie: avatar AT, "Ana Torres", "Administradora".

TOPBAR
- Breadcrumb "SICA / Dashboard".
- Buscador "Buscar", píldora con fecha "Lunes, 23 de noviembre de 2026",
  notificaciones con punto y avatar.

ENCABEZADO
- Eyebrow "RESUMEN GENERAL".
- Título "Buenos días, Ana".
- Subtítulo "Esto es lo que está pasando hoy en la clínica."
- Acciones: botón outline "Exportar" y botón primario "Nueva cita".

FILA DE 4 KPIs (tarjetas blancas, radio 16 px)
1. Citas de hoy: 4 · "3 confirmadas · 1 pendiente" · icono calendario teal.
2. Pacientes registrados: 11 · "+3 este mes" en verde · icono huella navy.
3. Solicitudes de adopción: 3 · "2 pendientes de revisión" en flame · icono corazón.
4. Alertas de stock: 6 · "1 agotado · requiere reposición" en rose · icono warning.

CUERPO (8 + 4 columnas)
Izquierda:
- Gráfico de barras "Atenciones de las últimas 8 semanas", leyenda Consultas (teal) y
  Vacunas (navy), eje 0-40, 8 columnas S1-S8.
- "Agenda de hoy" con 4 filas: 09:00 Luna/Control anual (confirmada),
  10:30 Rocky/Vacuna antirrábica (pendiente), 12:00 Milo/Revisión por apetito
  (confirmada), 15:30 Toby/Baño y corte de uñas (confirmada). Cada fila con emoji de
  mascota, tutor, veterinario y badge de estado. Enlace "Ver agenda completa".
Derecha:
- "Stock bajo" (6 productos): Gasas estériles (agotado, 0/10), Ketamina 50 mg/ml
  (2/3), Vacuna antirrábica (6/12) y Shampoo medicado (3/6) con barras y botón
  "Registrar entrada".
- "Solicitudes de adopción" (2 pendientes para Kira: Lucía Mendoza y Pablo Ríos) con
  botones "Aprobar" y "Revisar".
- "Accesos rápidos": Mascota, Tutor, Consulta y Usuarios.
- "Distribución por especie" con donut: 5 perros, 3 gatos, 1 ave, 1 pez, 1 otro.
- "Pacientes recientes" (columna izquierda, bajo la agenda): 5 filas con mascota,
  tutor, especie, estado, próxima cita y acción "Ver ficha".

ESTILO
Inter. Badges pill: verde confirmada, ámbar pendiente, rose crítico, teal informativo.
Iconos Material Symbols Rounded. Un solo botón primario teal. Datos reales, sin Lorem ipsum.
```

---

## Datos clave

- **4 citas hoy**, **11 pacientes**, **3 solicitudes**, **6 alertas de stock** (1 agotado).
- Stock crítico: Gasas estériles 0/10, Vacuna antirrábica 6/12, Shampoo medicado 3/6.
- Especies: Perro 5, Gato 3, Ave 1, Pez 1, Otro 1.

## Checklist

- [ ] Los cuatro KPIs se leen en menos de 5 segundos.
- [ ] La agenda muestra hora, mascota, motivo, veterinario y estado.
- [ ] Las alertas usan color + texto, no solo color.
- [ ] El gráfico no depende de una librería externa.
- [ ] El sidebar marca Dashboard como activo.
