# Prompt global · SICA para Google Stitch

Pega este brief en Google Stitch antes de generar las pantallas. Luego usa los prompts individuales de esta carpeta para cada vista.

---

## Brief maestro

```text
Actúa como diseñador de producto senior. Diseña SICA (Sistema Integrado de Cuidados
Animales), una aplicación web para una clínica veterinaria que también gestiona
adopciones y tutores.

OBJETIVO
Crear una interfaz SaaS moderna, clara y cálida que permita al equipo veterinario y a
los tutores gestionar mascotas, citas, historial clínico, vacunas, adopciones,
mensajería, inventario y usuarios.

USUARIOS
1. Administrador: acceso total, métricas, usuarios, inventario y adopciones.
2. Veterinario: pacientes, historial, agenda y canal de emergencias.
3. Recepción: citas, tutores, mascotas y stock.
4. Tutor: sus mascotas, citas, historial, mensajes y solicitudes de adopción.

IDIOMA Y CONTEXTO
Todo en español de Perú. Fechas como "lunes 23 de noviembre de 2026". Horas "09:00".
Moneda "S/". Trato cercano y profesional, de "tú".

ESTILO VISUAL
SaaS veterinario premium, limpio y ordenado. Superficies blancas, mucho aire, bordes
suaves y jerarquía tipográfica fuerte. Nada infantil ni caricaturesco. La calidez se
transmite con color, emojis de mascotas y microcopy, no con ilustraciones.

PALETA EXACTA
- Navy principal: #122842
- Navy secundario: #1B3A5C
- Teal de acción: #22A3A4
- Teal hover: #158386
- Flame para pendientes/adopción: #F28C28
- Leaf para disponible/confirmado: #3F9A39
- Fondo de app: #F5F7FB
- Tarjetas: #FFFFFF
- Bordes: #E7ECF3
- Texto principal: #1E293B
- Texto secundario: #64748B

TIPOGRAFÍA
Inter. Títulos de página 26 px/800, títulos de sección 14 px/700, cuerpo 13 px/400,
metadatos 10.5-11.5 px, badges 10.5 px/700. Eyebrows en mayúsculas con tracking.

LAYOUT
- Sidebar oscuro fijo de 248 px con degradado #122842 → #1B3A5C → #122842.
- Topbar blanca sticky de 64 px con breadcrumb, buscador, fecha, notificaciones y avatar.
- Contenido sobre #F5F7FB, máximo 1440 px, 12 columnas, gap de 20 px.
- Tarjetas blancas con radio 16 px, borde #E7ECF3 y sombra muy suave.
- Botones e inputs con radio 10 px.
- Badges, chips y avatares tipo pill.

NAVEGACIÓN (escritorio)
Grupo "Principal": Dashboard.
Grupo "Gestión": Mascotas, Tutores, Citas, Calendario, Historial clínico.
Grupo "Comunidad": Adopciones, Consejos de cuidado.
Grupo "Operaciones": Inventario.
Grupo "Administración": Usuarios y roles.
La vista del tutor muestra: Mi panel, Mis mascotas, Mensajes, Mis citas, Calendario,
Historial de mis mascotas, Adopciones y Consejos de cuidado.

COMPONENTES
- Tarjetas KPI con cifra grande, etiqueta y tendencia.
- Tablas densas con encabezado gris, avatar + nombre + correo en la primera columna.
- Badges de estado: verde confirmada, ámbar pendiente, rose cancelada, teal informativa.
- Barras y donuts con CSS, sin librerías.
- Calendario mensual de 7 columnas con eventos cortos.
- Chat con burbujas entrantes blancas y salientes teal.
- Timeline clínico con puntos de color.
- Formularios con labels de 12 px, inputs de 36-38 px y foco teal.

DATOS REALES A USAR
- Clínica: SICA, Lima, Perú. Fecha de referencia: 23/11/2026.
- 11 mascotas: Luna (Labrador, perra, 24.5 kg), Milo (gato mestizo, 4.2 kg),
  Rocky (Bulldog Francés, 12.8 kg), Coco (Amazona, 0.42 kg), Burbuja (Goldfish),
  Toby (Beagle, 11.4 kg), Canela (conejo enano, 1.6 kg), Kira (Border Collie,
  en adopción), Nube (Siamés, en adopción), Simón (mestizo, en adopción) y
  Mango (Golden Retriever, adoptado).
- 6 tutores: María Fernández, Jorge Salazar, Camila Rojas, Andrés Paredes,
  Valentina Cruz y Diego Herrera.
- 4 citas hoy: 09:00 Luna control anual (confirmada), 10:30 Rocky vacuna
  antirrábica (pendiente), 12:00 Milo revisión por apetito (confirmada),
  15:30 Toby baño y uñas (confirmada).
- 3 solicitudes de adopción: 2 pendientes para Kira, 1 aprobada para Mango.
- 12 ítems de inventario, 6 bajo mínimo y 1 agotado (gasas estériles).
- Conversación de seguimiento de Luna y conversación de emergencia por Milo.

REGLAS
- No inventes un estilo nuevo: respeta la paleta y la tipografía.
- Un solo botón primario teal por vista.
- El color nunca es el único indicador de estado; añade texto.
- Nada de "Lorem ipsum": usa los nombres y datos indicados.
- Diseña primero en escritorio 1440 px; luego adapta a tablet y móvil.
- Los formularios y botones son visuales, no necesitan funcionalidad real.
- Prioriza claridad, densidad útil y consistencia entre pantallas.

ENTREGABLE
Una pantalla completa por prompt, con sidebar, topbar y contenido. Incluye estados
vacíos o de alerta cuando la pantalla lo amerite. Mantén el mismo lenguaje visual en
todas las vistas.
```

---

## Cómo usar los prompts

1. Crea un proyecto en Stitch y pega el brief anterior.
2. Abre el prompt de la pantalla que quieras generar, por ejemplo `02-dashboard-admin.md`.
3. Pega solo el bloque **Prompt** de ese archivo.
4. Revisa el resultado contra `screens/02-dashboard-admin.html`.
5. Corrige colores, espaciados o textos con instrucciones cortas y específicas.
6. Repite con la siguiente pantalla para conservar consistencia.

---

## Orden recomendado

| Orden | Pantalla | Prompt |
| --- | --- | --- |
| 1 | Login | `01-login.md` |
| 2 | Dashboard administración | `02-dashboard-admin.md` |
| 3 | Mi panel · tutora | `03-dashboard-tutor.md` |
| 4 | Mascotas | `04-mascotas.md` |
| 5 | Citas | `05-citas.md` |
| 6 | Calendario | `06-calendario.md` |
| 7 | Historial clínico | `07-historial.md` |
| 8 | Adopciones | `08-adopciones.md` |
| 9 | Consejos de cuidado | `09-consejos.md` |
| 10 | Mensajes | `10-mensajes.md` |
| 11 | Inventario | `11-inventario.md` |
| 12 | Usuarios y roles | `12-usuarios.md` |
| 13 | Tutores | `13-tutores.md` |

---

## Ajustes rápidos

- **“Más aire”** → aumenta padding de tarjetas a 24 px y gap a 24 px.
- **“Más denso”** → reduce filas de tabla a 10 px verticales y metadatos a 10 px.
- **“Más clínico”** → baja la saturación del flame y usa navy para títulos.
- **“Más cálido”** → sube el teal en fondos suaves y añade emojis de mascota.
- **“Versión móvil”** → sidebar colapsable, KPIs en 2 columnas, tablas con scroll.
- **“Modo oscuro”** → no está previsto; si se pide, usa navy-950 como fondo y teal-300 como acento.
