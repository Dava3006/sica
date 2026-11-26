# 10 · Mensajes

**Archivo de referencia:** `screens/10-mensajes.html`
**Rol:** tutor / veterinario
**Objetivo:** comunicación directa con el veterinario, con un canal de emergencia separado.

---

## Prompt para Stitch

```text
Diseña la pantalla "Mensajes" de SICA. Escritorio 1440x1000, sidebar y topbar. La
vista es de la tutora María Fernández.

SIDEBAR (variante tutor)
- Mi panel, Mis mascotas, Mensajes (activo, badge 2), Mis citas, Calendario,
  Historial de mis mascotas, Adopciones, Consejos de cuidado.
- Pie: María Fernández, Tutora.

TOPBAR
- Breadcrumb "SICA / Mensajes".
- Píldora con fecha, notificaciones y avatar.

ENCABEZADO
- Eyebrow "MI ESPACIO".
- Título "Mensajes" y subtítulo "Canal directo con tu veterinario · 2 mensajes sin leer".
- Acciones: chip verde "Dr. Mendoza en línea" y botón danger "Emergencia".

CUERPO: tres columnas
1) Lista de conversaciones (280 px)
- Buscador "Buscar conversación…".
- Conversación activa: Dr. Carlos Mendoza · Seguimiento de Luna · vista previa
  "Le adjunto en la ficha lo que comió hoy…" · 08:40 · badge 1.
- Emergencia con Milo · canal de emergencias · 07:55 · badge rose 2 · avatar con
  indicador de alerta.
- Dra. Paola Ríos · Consulta de Milo · 12 nov · "Recuerda la cita de hoy a las 12:00."
- Equipo SICA · Recordatorios · 10 nov · "La vacuna de Luna vence en 65 días."
- Aviso al pie: canal de emergencias solo para urgencias reales.

2) Chat (flexible)
- Cabecera: avatar Dr. Carlos Mendoza con punto verde, "En línea · Veterinario",
  chip "🐶 Luna", botón de llamada y menú.
- Banner rose suave: "Este es el canal de consulta. Para urgencias usa el canal de
  emergencias." con botón "Cambiar".
- Mensajes agrupados por día:
  "Hace 3 días" · 09:30 Dr.: "Hola María, revisé los resultados de Luna y todo está
  dentro de los valores normales. 👌" · 18:02 María: "¡Qué alivio, doctor! 🙏 ¿Le
  sigo dando la misma comida?" · 18:12 Dr.: "Sí, mantén la misma comida por dos
  semanas más y evita los premios con colorantes. En la próxima cita medimos su peso."
  · 08:40 María: "Le adjunto en la ficha lo que comió hoy: sigue con buen apetito y
  mucha energía. 🐶".
  "Hoy" · nota de voz saliente con play, waveform y "0:12" · 08:42 ·
  tarjeta verde "Llamada finalizada · Dr. Carlos Mendoza · 3:06 min" ·
  Dr.: "Perfecto, María. Nos vemos hoy a las 09:00 en la clínica para el control
  anual. 🐾" · 08:45 · indicador "Dr. Mendoza está escribiendo…".
- Barra de composición: adjuntar, campo "Escribe un mensaje…", emoji y botón enviar teal.

3) Panel de contexto (300 px)
- Tarjeta de la mascota Luna: emoji, "Labrador · 3 años · 24.5 kg", badge Activa
  y enlace "Ver ficha completa".
- "Próxima cita": hoy 09:00 · Control anual · Dr. Mendoza · botón "Ver cita".
- "Archivos compartidos" (2): Hemograma_Luna.pdf (240 KB) y Comida_hoy.jpg (1.2 MB).
- Tarjeta rose "¿Es una urgencia?": "Usa el canal de emergencias solo si Milo o Luna
  necesitan atención inmediata." y botón danger "Abrir emergencias".
- "Contacto": +51 976 221 118 · vet@sica.com.

ESTILO
Burbujas entrantes blancas con borde, salientes teal con texto blanco, esquinas
superiores rectas, ancho máximo 78 %. Separadores de día con líneas. Fondo del chat
#F8FAFC. Inter. El canal de emergencia se distingue con rose, no con teal. Todo en
español.
```

---

## Datos clave

- Conversación principal: **Dr. Carlos Mendoza**, mascota **Luna**, seguimiento.
- Conversación de emergencia: **Milo**, llamada finalizada de 3:06.
- Otras: Dra. Paola Ríos (cita de Milo) y Equipo SICA (recordatorio de vacuna).
- Próxima cita de Luna: hoy 09:00.

## Checklist

- [ ] Se distingue chat normal de canal de emergencia.
- [ ] La conversación activa se ve claramente.
- [ ] Las burbujas tienen jerarquía y hora.
- [ ] El panel de contexto no roba espacio al chat.
- [ ] La barra de escritura es visible y usable.
