# SICA · Design System

Sistema de diseño usado por las 13 pantallas de `stitch/`. Está optimizado para un producto de **clínica veterinaria + adopciones**: cercano, ordenado y clínico, sin caer en un tono infantil.

- **Producto:** SICA · Sistema Integrado de Cuidados Animales
- **Idioma:** español (Perú)
- **Formato:** mockups estáticos HTML + Tailwind Play CDN
- **Referencia:** `assets/stitch.css`, `assets/tailwind.config.js`, `screens/`
- **Fecha de los datos:** lunes 23 de noviembre de 2026
- **Uso:** referencia visual y base para prompts de Google Stitch

---

## 1. Principios

1. **Claridad clínica primero.** La información importante (mascota, tutor, hora, estado, stock) se lee sin esfuerzo.
2. **Cercanía controlada.** El cuidado animal se transmite con color, microcopy y detalles, no con ilustraciones caricaturescas.
3. **Jerarquía en tres niveles.** Título de página → título de sección → dato secundario. Nunca compiten dos acentos.
4. **Estados visibles.** Confirmada, pendiente, atendida, cancelada, agotado y bajo stock siempre llevan color + texto + punto.
5. **Consistencia entre roles.** El mismo layout cambia el menú y el alcance, no el lenguaje visual.
6. **Densidad útil.** Las tablas y agendas muestran mucho sin sentirse apretadas: 12–16 px de padding y líneas suaves.

---

## 2. Paleta

### Colores de marca

| Token | Hex | Uso principal |
| --- | --- | --- |
| `navy-950` | `#122842` | Sidebar, títulos, texto fuerte, tabs activos |
| `navy-900` | `#1b3a5c` | Botón oscuro, degradado del sidebar |
| `navy-700` | `#2c557e` | Acento secundario, gráficos |
| `navy-100` | `#e2ecf7` | Fondos suaves, chips, avatares |
| `teal-500` | `#22A3A4` | **Acento principal**: CTA, activo, foco, datos positivos |
| `teal-600` | `#158386` | Hover de CTA y enlaces |
| `teal-50` | `#effbfa` | Fondos de tarjetas destacadas |
| `flame-500` | `#F28C28` | Alertas medias, pendientes, adopción |
| `leaf-500` | `#3F9A39` | Confirmado, disponible, saludable |
| `bg` | `#F5F7FB` | Fondo general de la aplicación |
| `line` | `#E7ECF3` | Bordes de tarjetas y divisores |

### Colores semánticos

| Estado | Fondo | Texto | Borde | Clase |
| --- | --- | --- | --- | --- |
| Confirmada / activa | `#ecfdf5` | `#047857` | `#a7f3d0` | `.badge-emerald` |
| Pendiente / atención | `#fffbeb` | `#b45309` | `#fde68a` | `.badge-amber` |
| Cancelada / crítico | `#fff1f2` | `#be123c` | `#fecdd3` | `.badge-rose` |
| Informativa / clínica | `#effbfa` | `#14696d` | `#b3e9e5` | `.badge-teal` |
| Rol administrador | `#f1f6fb` | `#274868` | `#e2ecf7` | `.badge-navy` |
| Rol tutor | `#faf5ff` | `#7e22ce` | `#e9d5ff` | `.badge-purple` |
| Neutral | `#f8fafc` | `#475569` | `#e2e8f0` | `.badge-slate` |
| Adopción | `#fff7ed` | `#b9500f` | `#fed7aa` | `.badge-flame` |

### Reglas de color

- El **teal** es el único acento de acción. No usar teal y flame en el mismo botón.
- El **navy** estructura; no se usa para estados positivos.
- El **flame** solo aparece en alertas, pendientes o adopción.
- El **rose** se reserva para errores, cancelaciones y emergencias.
- Los fondos de tarjetas son blancos; el fondo de la app es `#F5F7FB`.
- Los degradados se usan únicamente en superficies grandes: sidebar, panel de login y hero de la galería.

---

## 3. Tipografía

**Familia:** `Inter` (400, 500, 600, 700, 800) con fallback a `ui-sans-serif, system-ui`.

| Rol | Tamaño | Peso | Color | Notas |
| --- | --- | --- | --- | --- |
| Título de página | 26 px | 800 | `navy-950` | `letter-spacing: -0.012em` |
| Título de sección | 14 px | 700 | `navy-950` | Debajo va un subtítulo de 11.5 px |
| Título de tarjeta | 13 px | 700 | `navy-950` | — |
| Cuerpo | 13 px | 400 | `#334155` | Altura de línea 1.5 |
| Texto de tabla | 13 px | 400 | `#334155` | Encabezados 10 px/700 en mayúsculas |
| Metadato | 10.5–11.5 px | 400–600 | `#64748b` | Fechas, tutores, ayudas |
| Eyebrow | 10.5 px | 700 | `teal-600` | Mayúsculas, tracking 0.14em |
| Cifra KPI | 26 px | 800 | `navy-950` | — |
| Badge | 10.5 px | 700 | Según estado | — |

**Reglas**

- No usar más de tres tamaños por tarjeta.
- Los títulos no llevan punto final.
- Los datos numéricos importantes se alinean a la izquierda; las cifras de tablas, a la derecha.
- Evitar mayúsculas sostenidas salvo en eyebrows, encabezados de tabla y etiquetas cortas.

---

## 4. Espaciado, radios y sombras

| Token | Valor | Uso |
| --- | --- | --- |
| Espacio base | `4 px` | Unidad mínima |
| Gap de grilla | `20 px` | Entre tarjetas principales |
| Padding de tarjeta | `20 px` | `.card-pad` |
| Padding de tabla | `12 px 16px` | Filas |
| Padding de sidebar | `16 px` | Laterales |
| Radio tarjeta | `16 px` | `.card` |
| Radio control | `10 px` | Botones, inputs, selects |
| Radio pill | `999 px` | Badges, chips, avatares |
| Radio tile | `11 px` | `.icon-tile` |
| Sombra tarjeta | `0 1px 2px rgba(16,24,40,.04), 0 1px 3px rgba(16,24,40,.08)` | `.card`, `.shadow-card` |
| Sombra flotante | `0 12px 32px rgba(18,40,66,.14)` | Menús, tarjetas destacadas |

**Grilla**

- Contenedor máximo: `1440 px`, centrado, con `24 px` de padding lateral.
- Escritorio: sidebar de `248 px` + contenido flexible.
- Contenido: 12 columnas; las vistas de detalle usan `8 + 4`.
- Tablet: sidebar colapsable; tarjetas de KPI en 2 columnas.
- Móvil: una columna; tablas con scroll horizontal y `min-width` explícito.

---

## 5. Layout

### Sidebar (`.sidebar`)

- Fondo: degradado vertical `#122842 → #1b3a5c → #122842`.
- Ancho: `248 px`, fijo en escritorio.
- Marca: tile teal de `44 px` con icono `pets` y corazón flame.
- Navegación: grupos con etiqueta en mayúsculas (`nav-label`), ítems de `13.5 px`.
- Ítem activo: fondo `rgba(255,255,255,.1)`, texto blanco, icono teal.
- Badge de conteo: rojo, `20 px`, solo para mensajes o alertas.
- Pie: tarjeta de usuario con avatar, nombre y rol.

### Topbar (`.topbar`)

- Altura: `64 px`, sticky, fondo blanco al 86 % con blur.
- Contenido: breadcrumb, buscador, notificaciones, ayuda y avatar.
- Borde inferior de `1 px` con `rgba(226,232,240,.8)`.

### Encabezado de página

1. Eyebrow opcional.
2. Título `h1` de 26 px.
3. Subtítulo de 13 px.
4. Acciones a la derecha (máximo dos botones; uno primario).

---

## 6. Componentes

### Botones (`.btn`)

| Variante | Fondo | Texto | Uso |
| --- | --- | --- | --- |
| `.btn-primary` | `teal-500` | Blanco | Acción principal de la pantalla |
| `.btn-dark` | `navy-900` | Blanco | Acción principal alternativa |
| `.btn-outline` | Blanco | `#334155` | Acción secundaria |
| `.btn-ghost` | Transparente | `#64748b` | Acciones terciarias e iconos |
| `.btn-danger` | `#e11d48` | Blanco | Emergencias y eliminación |

- Altura estándar: `36–38 px`; `.btn-sm`: `30 px`.
- Icono a la izquierda, texto, nunca solo icono salvo `.btn-icon`.
- Un solo botón primario por bloque visual.
- Estados: hover oscurece, focus con anillo teal de `3 px`, disabled al 50 %.

### Formularios

- `.input`, `.select`, `.textarea`: borde `#dbe3ee`, radio `10 px`, padding `9px 12px`.
- Focus: borde `teal-400` + anillo `rgba(69,190,188,.18)`.
- Etiqueta: `.field-label` de 12 px/600.
- Placeholder: `#94a3b8`.
- Errores: borde rose + texto de 11 px.
- Los formularios de demostración no envían datos.

### Tarjetas (`.card`)

- Fondo blanco, borde `#e7ecf3`, radio `16 px`, sombra suave.
- `.card-pad` para contenido; tablas y listas van a sangre con header propio.
- `.card-hover` eleva `2 px` y aumenta la sombra.
- No anidar más de dos niveles de tarjetas.

### Badges (`.badge`)

- Siempre incluyen texto; el punto (`.dot`) es opcional.
- No usar badges como botones.
- Para estado: color de fondo + texto + borde del mismo tono.
- Para conteo: `.nav-badge` en sidebar.

### Avatares (`.avatar`)

- Tamaños: `32`, `40`, `56`, `72 px`.
- Iniciales en mayúsculas, sin imagen en los mockups.
- El color del avatar identifica el rol: navy admin, teal vet, amber recepción, purple tutor, rose tutora.
- Para mascotas se usan emojis dentro de `.pet-face` con fondo degradado suave.

### Tablas (`.table-sica`)

- Encabezado gris claro, 10 px/700, mayúsculas, tracking `0.08em`.
- Filas de `12px 16px`, borde inferior `#f1f5f9`, hover `#f8fafc`.
- Primera columna: identidad (avatar + nombre + correo).
- Última columna: acciones alineadas a la derecha.
- En móvil: scroll horizontal, nunca ocultar columnas críticas.

### Calendario

- Grilla de 7 columnas, celdas de `104 px` mínimo.
- Día actual: fondo `teal-50`, borde teal, número en pill teal.
- Eventos: bloques de 9.5 px, una línea, color por tipo.
- Días fuera del mes: opacidad 40 %.

### Chat

- Burbuja entrante: blanca con borde, esquina superior izquierda recta.
- Burbuja saliente: teal, texto blanco, esquina superior derecha recta.
- Ancho máximo: 78 %.
- Separador de día con líneas a los lados.
- Emergencia: fondo rose suave, borde rose, etiqueta “Emergencia”.

### Timeline

- Línea vertical de `2 px` en `#e8eef6`.
- Punto de `12 px` con borde de `3 px` según tipo: teal consulta, flame alerta, navy control, rose cancelación.
- Contenido a `26 px` del borde izquierdo.

### Gráficos

- Barras: teal para consultas, navy para vacunas, altura relativa sobre una grilla punteada.
- Donut: cinco segmentos (teal, navy, flame, leaf, purple) con centro blanco.
- Progress: pista `#eef2f7`; relleno teal, flame o rose según criticidad.
- No se usan librerías: CSS puro para los mockups.

### Chips y tabs

- `.chip`: pill blanco con borde; activo navy con texto blanco.
- `.tab`: rectangular redondeado; activo navy con sombra.
- Se usan para filtros, no para navegación principal.

---

## 7. Iconografía

- **Material Symbols Rounded**, peso 500, tamaño base `22 px`.
- En navegación: `19 px`; en botones: `18 px`; en badges: `14–16 px`.
- Relleno (`FILL 1`) solo en marca, favoritos y estados activos.
- Todo icono de acción debe tener texto o `title`/`aria-label`.
- Iconos de mascota: emojis (`🐶 🐱 🦜 🐰 🐠`) para dar calidez sin depender de ilustraciones.

---

## 8. Contenido y tono

- Trato de **“tú”**, cercano pero profesional: “Revisa la ficha”, “Confirma la cita”.
- Nombres de mascotas siempre en negrita o como encabezado.
- Fechas en español: `lunes 23 de noviembre de 2026`, horas en formato `09:00`.
- Moneda: `S/` con dos decimales cuando sea precio.
- Estados en una palabra: `Confirmada`, `Pendiente`, `Atendida`, `Cancelada`, `Agotado`.
- Mensajes de ayuda breves, una línea.
- Evitar signos de exclamación en exceso y lenguaje técnico sin contexto.

---

## 9. Accesibilidad

- Contraste mínimo AA en texto principal (`#334155` sobre blanco = 9.7:1).
- El color nunca es el único indicador: siempre va acompañado de texto.
- Foco visible en todos los controles (anillo teal).
- Áreas táctiles de al menos `36 × 36 px` en acciones.
- Tablas con encabezados `<th>` y jerarquía correcta de `h1` → `h2` → `h3`.
- Iconos decorativos con `aria-hidden="true"` cuando se implementen en producción.
- No usar texto menor a `10 px` para información esencial.

---

## 10. Reglas para Google Stitch

Al generar una pantalla nueva:

1. Usa la paleta exacta de la sección 2. No inventes acentos nuevos.
2. Respeta el layout sidebar + topbar + contenido.
3. Mantén una sola acción primaria teal por pantalla.
4. Usa tarjetas blancas sobre `#F5F7FB`, con radio 16 px.
5. Incluye datos reales del set de demostración; no uses “Lorem ipsum”.
6. Muestra al menos un estado vacío, uno de carga o uno de error cuando aplique.
7. No cambies la tipografía ni los tamaños base.
8. Genera en escritorio primero; luego adapta a tablet y móvil.
9. Mantén los textos en español de Perú.
10. Si el resultado se desvía, prioriza `screens/` como fuente de verdad.

### Prompt de contexto recomendado

```text
Diseña una interfaz web para SICA, sistema de clínica veterinaria y adopciones.
Estilo: SaaS moderno, limpio y clínico, con calidez.
Colores: navy #122842, teal #22A3A4, flame #F28C28, leaf #3F9A39,
fondo #F5F7FB, tarjetas blancas.
Tipografía: Inter.
Layout: sidebar oscuro de 248 px + topbar de 64 px + contenido en 12 columnas.
Componentes: tarjetas de 16 px de radio, badges pill, tablas densas y claras,
iconos Material Symbols Rounded.
Idioma: español (Perú). Datos: clínica veterinaria con 11 mascotas y 6 tutores.
```

---

## 11. Archivos de referencia

| Archivo | Qué define |
| --- | --- |
| `assets/tailwind.config.js` | Tokens de color, fuente y sombras para Tailwind |
| `assets/stitch.css` | Componentes y utilidades compartidas |
| `screens/*.html` | Implementación visual de cada pantalla |
| `data/demo-data.json` | Datos de demostración completos |
| `prompts/*.md` | Briefs listos para Stitch |

Para dudas de uso, vuelve a `README.md`.
