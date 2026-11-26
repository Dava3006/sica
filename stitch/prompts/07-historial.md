# 07 · Historial clínico

**Archivo de referencia:** `screens/07-historial.html`
**Rol:** veterinario / tutor (lectura)
**Objetivo:** ficha clínica completa de una mascota, con timeline, vacunas y peso.

---

## Prompt para Stitch

```text
Diseña la pantalla "Historial clínico" de SICA para la mascota Luna. Escritorio
1440x1100, sidebar y topbar.

SIDEBAR
- Dashboard, Mascotas, Tutores, Citas, Calendario, Historial clínico (activo),
  Adopciones, Consejos, Inventario, Usuarios y roles.

TOPBAR
- Breadcrumb "SICA / Historial clínico / Luna".
- Píldora con fecha, notificaciones y avatar.

ENCABEZADO
- Eyebrow "CLÍNICA".
- Título "Historial clínico" y subtítulo "Consultas, tratamientos y vacunas por mascota".
- Acciones: botón outline "Imprimir" y botón primario "Nueva consulta".

ENCABEZADO DEL PACIENTE (tarjeta destacada)
- Emoji 🐶 en tile teal de 72 px.
- Nombre "Luna" en 26 px/800, "Labrador Retriever · Hembra · 3 años".
- Badges: Activa (verde), Paciente frecuente (teal).
- Datos: peso 24.5 kg, microchip 982000123456789, color crema, tutor María Fernández.
- Franja de alerta flame: alergia alimentaria a la proteína de pollo.

CUERPO (8 + 4)
Izquierda:
- Tabs: "Consultas" (activo, 3), "Vacunas" (2), "Signos vitales", "Documentos".
- Timeline "Historial de consultas" con entradas:
  1. Hace 30 días · Consulta · Vómito y diarrea de 24 horas · Diagnóstico
     gastroenteritis aguda · Tratamiento dieta blanda, hidratación y antiemético ·
     Receta metoclopramida 10 mg cada 8 h por 3 días · Peso 24.5 kg · Dr. Carlos Mendoza.
  2. Hace 4 meses · Control · Control anual · Paciente sana, condición corporal ideal ·
     Sin tratamiento · Limpieza dental programada · Peso 23.8 kg · Dr. Carlos Mendoza.
  3. Hace 6 meses · Seguimiento · Dermatitis leve por alergia alimentaria ·
     Picazón en el lomo y orejas · Dieta hipoalergénica y baños medicados ·
     Shampoo medicado cada 7 días por 1 mes · Peso 24.2 kg · Dra. Paola Ríos.
  Cada entrada con punto de color, fecha, tipo, diagnóstico, tratamiento, receta y
  enlace "Ver detalle".
- "Vacunas" dentro de la columna: Antirrábica (aplicada 27/01/2026, próxima
  27/01/2027, lote RAB-2025-118, vigente), Séxtuple canina (07/05/2026 →
  07/05/2027, lote SEX-2025-042, vigente). Badge "Al día".
- "Evolución de peso": gráfico de línea o barras simple con 23.2, 23.8 y 24.5 kg,
  con etiqueta "24.5 kg" y rango de referencia.
Derecha:
- "Tutor responsable": María Fernández, documento 45872133, teléfono +51 987 112 233,
  correo maria.fernandez@email.com, dirección Av. Los Cedros 245, San Isidro.
  Botones "Llamar" y "Enviar mensaje".
- "Resumen clínico": edad, peso, sexo, especie, estado, última visita.
- "Adjuntos": 3 archivos (hemograma.pdf, radiografia.jpg, receta-30d.pdf) con peso y
  fecha.
- "Notas internas": tarjeta con nota "Alergia leve a la proteína de pollo. Evitar
  premios con colorantes."

ESTILO
Timeline limpio con línea vertical y puntos teal/amber/navy. Tarjetas blancas,
tipografía Inter, badges pill. El historial debe sentirse clínico y fácil de escanear,
no como una red social. Un solo botón primario teal.
```

---

## Datos clave

- Paciente: **Luna**, Labrador Retriever, hembra, 3 años, 24.5 kg, activa.
- Tutor: **María Fernández**.
- Alergia: proteína de pollo.
- Vacunas: antirrábica y séxtuple, ambas vigentes.
- Consulta reciente: gastroenteritis aguda hace 30 días.

## Checklist

- [ ] La identidad de la mascota y el tutor se ven primero.
- [ ] El timeline distingue consulta, control y seguimiento.
- [ ] Las vacunas muestran próxima dosis y lote.
- [ ] El peso tiene una lectura clara.
- [ ] Las acciones de contacto son visibles.
