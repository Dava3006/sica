# 03 · Mi panel · tutora

**Archivo de referencia:** `screens/03-dashboard-tutor.html`
**Rol:** tutor
**Objetivo:** vista personal y tranquilizadora de las mascotas, citas y trámites de María.

---

## Prompt para Stitch

```text
Diseña el panel personal de una tutora en SICA. Escritorio 1440x1000. Es la versión
del dashboard para el rol Tutor: mismo lenguaje visual, navegación reducida y acento
cálido.

SIDEBAR (variante tutor)
- Degradado navy. Logo SICA.
- Grupo MI ESPACIO: Mi panel (activo), Mis mascotas, Mensajes (badge 2), Mis citas,
  Calendario, Historial de mis mascotas.
- Grupo COMUNIDAD: Adopciones, Consejos de cuidado.
- Sin Inventario ni Usuarios.
- Pie: avatar MF, "María Fernández", "Tutora".

TOPBAR
- Breadcrumb "SICA / Mi panel".
- Derecha: píldora con fecha "Lunes, 23 de noviembre de 2026", campana con badge
  y avatar MF con nombre y rol.

ENCABEZADO
- Eyebrow "MI ESPACIO".
- Título "Hola, María".
- Subtítulo "Este es el resumen de Luna y Milo para hoy."
- Acciones: botón outline "Agregar mascota" (icono +) y botón primario
  "Solicitar cita" (icono calendario).

TARJETA DE PRÓXIMA CITA (ancha, navy con patrón)
- Badge "PRÓXIMA CITA" y emoji de perro.
- Título "Luna · Control anual".
- Línea "Hoy, lunes 23 de noviembre · 09:00 · Dr. Carlos Mendoza".
- Derecha: contador "FALTAN 2 h 15 min" y botones outline "Ver cita" y "Escribir".

KPIs (4 tarjetas)
- Mis mascotas: 2 · "Luna y Milo".
- Citas este mes: 3 · "2 hoy · 1 próxima".
- Vacunas al día: 2/2 · "Próxima dosis en 65 días".
- Solicitudes: 1 · "Aprobada · Mango".

CUERPO (8 + 4)
Izquierda:
- "Mis mascotas" con enlace "Gestionar": dos tarjetas.
  Luna · avatar perro · badge Activa · Labrador Retriever · Hembra · 3 años ·
  24.5 kg · microchip 982…789 · "Hoy · 09:00" + badge "Control anual" ·
  alerta flame "Alergia leve a proteína de pollo".
  Milo · avatar gato · badge Activo · Mestizo · Macho · 2 años · 4.2 kg ·
  microchip 982…321 · "Hoy · 12:00" + badge "Revisión" ·
  check verde "Vacuna triple felina aplicada".
- "Próximas citas" con enlace "Ver todas": 3 filas con fecha, hora, mascota, motivo,
  veterinario, tipo y estado:
  HOY 09:00 Luna · Control anual y revisión dental · Dr. Carlos Mendoza · Consulta ·
  Confirmada.
  HOY 12:00 Milo · Revisión por pérdida de apetito · Dra. Paola Ríos · Consulta ·
  Confirmada.
  28 NOV 08:30 Luna · Limpieza dental programada · Dr. Carlos Mendoza · Cirugía ·
  Pendiente.
- "Mi solicitud de adopción" con enlace "Ver adopciones": tarjeta verde suave,
  "Seguimiento de Mango", título "Mango ya encontró su hogar", texto
  "Golden Retriever · 2 años y medio · Tu solicitud fue aprobada el 18 de noviembre."
  y badge "Aprobada".
Derecha:
- "Vacunas" con badge "Al día": tres filas.
  Luna · Antirrábica · "Próxima dosis: 27 ene 2027" · badge "65 días".
  Milo · Triple felina · "Aplicada el 11 nov 2026" · badge verde "Aplicada".
  Luna · Séxtuple canina · "Próxima dosis: 7 may 2027" · badge "165 días".
- "Mensajes" con enlace "Abrir": Dr. Carlos Mendoza, 08:40, vista previa del
  seguimiento de Luna y botón outline "Responder".
- "Consejo del día" ("Para Luna y Milo"): "Agua limpia y fresca todo el día",
  texto breve y enlace "Ver más consejos".
- "Tutor": avatar MF, María Fernández, tutor@sica.com, +51 987 112 233 y
  dirección "Av. Los Cedros 245, San Isidro".

ESTILO
Cálido pero clínico. Teal como acento, flame solo para pendientes y alertas, verde
para estados positivos. Tarjetas blancas, badges pill, tipografía Inter. Todo en
español. Datos reales.
```

---

## Datos clave

- Tutora: **María Fernández**, mascotas **Luna** y **Milo**.
- Citas: Luna hoy 09:00 (control anual) y 28/11 08:30 (limpieza dental); Milo hoy 12:00.
- Adopción: **Mango**, solicitud **aprobada**.
- Vacunas: ambas mascotas al día.

## Checklist

- [ ] El sidebar no muestra módulos administrativos.
- [ ] Las dos mascotas tienen ficha clara y estado.
- [ ] La próxima cita domina la parte superior sin tapar los KPIs.
- [ ] La adopción aprobada se distingue de las pendientes.
- [ ] El tono se siente personal, no corporativo.
