# 06 · Calendario

**Archivo de referencia:** `screens/06-calendario.html`
**Rol:** clínica
**Objetivo:** vista mensual de la agenda con detalle del día seleccionado.

---

## Prompt para Stitch

```text
Diseña la pantalla "Calendario" de SICA. Escritorio 1440x1000, sidebar y topbar.

SIDEBAR
- Dashboard, Mascotas, Tutores, Citas, Calendario (activo), Historial clínico,
  Adopciones, Consejos, Inventario, Usuarios y roles.

TOPBAR
- Breadcrumb "SICA / Calendario".
- Píldora con fecha "Lunes, 23 de noviembre de 2026", notificaciones y avatar.

ENCABEZADO
- Eyebrow "AGENDA".
- Título "Calendario" y subtítulo "Vista mensual de citas de la clínica".
- Acciones: flecha anterior, etiqueta "Noviembre 2026", flecha siguiente, botón
  outline "Hoy" y botón primario "+ Nueva cita".

CUERPO (8 + 4)
Izquierda:
- Barra superior con chips "12 citas en el mes", "4 confirmadas", "5 pendientes" y
  leyenda de colores: Consulta teal, Vacuna navy, Estética flame, Cirugía rose.
- Calendario mensual de 7 columnas (Lun-Dom), noviembre 2026.
- Encabezados de día en 10 px/700 gris.
- Celdas de mínimo 104 px con número de día y hasta 2-4 eventos cortos.
- Día 23 resaltado: fondo teal suave, borde teal y número en pill teal.
- Días 26-31 de octubre y 1-6 de diciembre con opacidad reducida.
- Eventos con color por tipo: consulta teal, vacunación navy, cirugía rose,
  estética flame, pre-adopción purple y cancelada gris tachada.
- Eventos del mes: 11 Milo · triple, 16 Toby · otitis, 20 Canela (cancelada),
  23 Luna · control, Rocky · vacuna, Milo · revisión, Toby · estética,
  24 Coco · control y Burbuja, 25 Canela · vacuna, 28 Luna · cirugía,
  30 Kira · pre-adopción.

Derecha:
- "HOY · Lunes 23 de noviembre" con "4 citas programadas" y botón "+":
  09:00 Luna · Control anual · Dr. Carlos Mendoza · 30 min · punto verde.
  10:30 Rocky · Vacuna antirrábica · Dr. Carlos Mendoza · 20 min · punto ámbar.
  12:00 Milo · Revisión · Dra. Paola Ríos · 30 min · punto verde.
  15:30 Toby · Baño y corte · Dra. Paola Ríos · 45 min · punto verde.
  Pie: Confirmadas 3 · Pendientes 1 · enlace "Ver agenda".
- "Resumen del mes": Consultas 7 (barra teal), Vacunaciones 3 (barra navy),
  Estética y cirugía 2 (barra flame).
- Nota navy: "La demanda de consultas creció 18% frente a octubre. Refuerza el
  turno de los lunes."

ESTILO
Tabla-calendario limpia, sin bordes gruesos. Teal para el día actual, navy para
títulos. Badges y chips pill. Inter. No uses una librería de calendario; dibuja la
grilla con divs. Todo en español.
```

---

## Datos clave

- **12 citas en noviembre**: 4 confirmadas, 5 pendientes, 2 atendidas, 1 cancelada.
  En total hay 14 citas registradas (incluye septiembre y octubre).
- Día actual: **lunes 23 de noviembre de 2026**.
- Eventos del día: 09:00 Luna, 10:30 Rocky, 12:00 Milo, 15:30 Toby.

## Checklist

- [ ] La grilla se lee como un mes real de noviembre de 2026.
- [ ] El día 23 se distingue sin confundirse con los eventos.
- [ ] Hay detalle del día seleccionado con sus estados.
- [ ] Los eventos no saturan las celdas.
- [ ] La leyenda explica los colores.
