# 09 · Consejos de cuidado

**Archivo de referencia:** `screens/09-consejos.html`
**Rol:** todos (vista de comunidad)
**Objetivo:** biblioteca de consejos por especie con guías destacadas y señales de urgencia.

---

## Prompt para Stitch

```text
Diseña la pantalla "Consejos de cuidado" de SICA. Escritorio 1440x1100, sidebar y topbar.

SIDEBAR
- Dashboard, Mascotas, Tutores, Citas, Calendario, Historial clínico, Adopciones,
  Consejos de cuidado (activo), Inventario, Usuarios y roles.

TOPBAR
- Breadcrumb "Comunidad / Consejos de cuidado".
- Buscador "Buscar un consejo…", notificaciones, ayuda, avatar.

ENCABEZADO
- Eyebrow "COMUNIDAD".
- Título "Consejos de cuidado" y subtítulo "Guías prácticas para el bienestar de cada especie".
- Acciones: botón outline "Guardar guía".

HERO DE BÚSQUEDA
- Panel navy con retícula, badge "Biblioteca de cuidado" y titular "Todo lo que
  necesitas para cuidar mejor." Texto "Consejos revisados por el equipo veterinario
  de SICA."
- Buscador grande "Busca un consejo, especie o categoría…" y botón primario "Buscar".
- Chips blancos translúcidos: Salud, Alimentación, Higiene, Bienestar, Emergencias.

FILTROS
- Chips de especie: Todos (activo), 🐶 Perro, 🐱 Gato, 🦜 Ave, 🐠 Pez, 🐰 Otro.
- Contador a la derecha: "28 consejos · 6 categorías".

CUERPO (8 + 4)
Izquierda:
- Guía destacada grande, 2 columnas: fondo teal suave con emoji 🏠 y badge
  "Guía destacada"; a la derecha badge Bienestar, badge Todos, "6 min de lectura",
  título "Prepara tu hogar para un nuevo integrante", resumen de espacios seguros,
  productos tóxicos, rincón tranquilo y visita veterinaria inicial, tags "Espacio
  seguro", "Primera visita", "Kit básico", botón "Leer guía".
- Grilla 2 columnas de tarjetas:
  1. Salud · "Una revisión veterinaria al año" · icono stethoscope · Todos.
  2. Alimentación · "Agua limpia y fresca todo el día" · icono water_drop · Todos.
  3. Emergencias · "Prepara un botiquín básico" · icono medical_services · Todos.
  4. Emergencias · "Evita el golpe de calor" · icono wb_sunny · Todos.
  5. Ejercicio · "Paseos diarios y sniff time" · icono directions_walk · Perro.
  6. Higiene · "Arena limpia y caja amplia" · icono cleaning_services · Gato.
  7. Salud · "Cuidado con las plantas tóxicas" · icono local_florist · Gato.
  8. Bienestar · "Una jaula espaciosa y estimulante" · icono flutter_dash · Ave.
  Cada tarjeta: icono en tile de color, badge de categoría, título 13 px/700,
  resumen de 2 líneas, especie y enlace "Leer más".
- Botón outline centrado "Cargar más consejos".

Derecha:
- Tarjeta "Señales de urgencia" con cabecera rose y lista: vómitos o diarrea
  persistentes, dificultad para respirar, sangrado que no se detiene, convulsiones o
  desmayos, ingestión de tóxicos. Teléfono de emergencias +51 987 654 321 y botón
  danger "Abrir canal de emergencias".
- Checklist "Nuevo integrante" con 5 ítems: comida y bebedero, cama y zona tranquila,
  transportadora o correa, juguetes y rascador, cita veterinaria inicial. Botón
  "Descargar checklist".
- "¿Sabías que…?" con dato sobre los gatos y el agua (al menos 2 cm, fuente puede
  aumentar el consumo hasta 30 %).

ESTILO
Editorial y cálido: tarjetas blancas, tiles de color, badges de categoría, emojis
grandes. Teal para salud, flame para emergencias, leaf para ejercicio, purple para
higiene. Inter. Un solo botón primario teal. Todo en español.
```

---

## Datos clave

- **28 consejos · 6 categorías** (la vista muestra 9).
- Categorías: Salud, Alimentación, Emergencias, Ejercicio, Higiene, Bienestar.
- Especies: Todos, Perro, Gato, Ave, Pez, Otro.
- Emergencias SICA: **+51 987 654 321**.

## Checklist

- [ ] La guía destacada domina la jerarquía.
- [ ] Las tarjetas se pueden escanear por categoría y especie.
- [ ] Las señales de urgencia son visibles pero no alarmistas.
- [ ] El checklist se siente accionable.
- [ ] No hay muros de texto.
