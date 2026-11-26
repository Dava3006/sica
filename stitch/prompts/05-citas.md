# 05 · Citas

**Archivo de referencia:** `screens/05-citas.html`
**Rol:** clínica / recepción
**Objetivo:** gestionar la agenda del día y las próximas citas sin cruces.

---

## Prompt para Stitch

```text
Diseña la pantalla "Citas" de SICA. Escritorio 1440x1000 con sidebar y topbar.

SIDEBAR
- Dashboard, Mascotas, Tutores, Citas (activo), Calendario, Historial clínico,
  Adopciones, Consejos, Inventario, Usuarios y roles.

TOPBAR
- Breadcrumb "SICA / Citas".
- Píldora con fecha "Lunes, 23 de noviembre de 2026", notificaciones y avatar.

ENCABEZADO
- Eyebrow "GESTIÓN".
- Título "Citas" y subtítulo "Agenda de la clínica · 14 citas registradas · 12 en noviembre".
- Acciones: botón outline "Calendario" y botón primario "Nueva cita".

FRANJA DE CONTEO
- 4 mini tarjetas: Hoy 4 (teal), Confirmadas 3 (verde), Pendientes 1 (ámbar),
  Atendidas 4 (navy). Cada una con icono y etiqueta.

CUERPO (8 + 4)
Izquierda:
- Sección "Hoy · Lunes 23 de noviembre", badge "Día actual", subtítulo "4 citas ·
  3 confirmadas y 1 pendiente".
- Cuatro filas de cita. Cada fila: hora grande + duración, emoji de mascota, nombre,
  tipo (Consulta/Vacunación/Estética), badge de estado, motivo, tutor · veterinario,
  y botones "Reprogramar" (outline) + "Atender" (primario). Para la cita pendiente,
  botón "Confirmar" en lugar de "Reprogramar".
  1. 09:00 · Luna · Consulta · Confirmada · Control anual y revisión dental ·
     María Fernández · Dr. Carlos Mendoza.
  2. 10:30 · Rocky · Vacunación · Pendiente · Refuerzo vacuna antirrábica ·
     Jorge Salazar · Dr. Carlos Mendoza.
  3. 12:00 · Milo · Consulta · Confirmada · Revisión por pérdida de apetito ·
     María Fernández · Dra. Paola Ríos.
  4. 15:30 · Toby · Estética · Confirmada · Baño y corte de uñas ·
     Diego Herrera · Dra. Paola Ríos.
- Sección "Próximas citas" con 3 filas compactas: Coco 24/11 10:00 (chequeo de
  plumaje), Burbuja 24/11 11:30 (aleta caudal), Canela 25/11 09:30 (vacuna mixomatosis).

Derecha:
- "Resumen del día": 4 citas, 3 confirmadas, 1 pendiente, 0 canceladas, con barras.
- "Disponibilidad de veterinarios": Dr. Carlos Mendoza y Dra. Paola Ríos con horarios
  y porcentaje de ocupación.
- "Acciones rápidas": Nueva cita, Registrar tutor, Ver calendario.

ESTILO
Tarjetas blancas, filas con hover teal suave, badges de estado, iconos Material
Symbols Rounded, Inter. Un solo primario por fila ("Atender"). Todo en español.
```

---

## Datos clave

**4 citas hoy**, **3 confirmadas**, **1 pendiente**, **4 atendidas** en el historial.
Próximas: Coco (24/11), Burbuja (24/11), Canela (25/11).

## Checklist

- [ ] Se entiende qué citas son de hoy y cuáles próximas.
- [ ] Cada cita muestra mascota, tutor, veterinario y motivo.
- [ ] Los estados no dependen solo del color.
- [ ] Las acciones principales son claras y no se repiten en exceso.
- [ ] La fecha visible coincide con el calendario.
