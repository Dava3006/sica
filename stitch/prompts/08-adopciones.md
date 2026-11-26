# 08 · Adopciones

**Archivo de referencia:** `screens/08-adopciones.html`
**Rol:** todos (gestión para admin/recepción)
**Objetivo:** publicar mascotas, revisar solicitudes y celebrar adopciones responsables.

---

## Prompt para Stitch

```text
Diseña la pantalla "Adopciones" de SICA. Escritorio 1440x1000, sidebar y topbar.

SIDEBAR
- Dashboard, Mascotas, Tutores, Citas, Calendario, Historial clínico,
  Adopciones (activo), Consejos, Inventario, Usuarios y roles.

TOPBAR
- Breadcrumb "Comunidad / Adopciones".
- Buscador, notificaciones, ayuda, avatar.

ENCABEZADO
- Eyebrow "COMUNIDAD".
- Título "Adopciones" y subtítulo "Publica mascotas y gestiona cada solicitud con seguimiento".
- Acciones: botón outline "Exportar" y botón primario "Nueva publicación".

HERO
- Tarjeta navy con patrón sutil, eyebrow "PROGRAMA DE ADOPCIONES" y título
  "3 mascotas buscan una segunda oportunidad." Texto: "Kira, Nube y Simón están
  listos para encontrar un hogar responsable. Revisa las solicitudes pendientes y
  completa el seguimiento."
- Tres métricas a la derecha: 3 En adopción · 2 Pendientes · 1 Adoptado.

TOOLBAR
- Chips: Publicaciones (activo, 4), Solicitudes (3), Adoptados.
- Buscador "Buscar publicación…" y select de estado (Disponible, En proceso, Adoptado).

CUERPO (8 + 4)
Izquierda: grilla 2x2 de publicaciones.
1. Kira · Border Collie · Hembra · 1.5 años · 16.3 kg · EN PROCESO · 2 solicitudes ·
   esterilizada · vacunas al día · San Isidro · "Muy energética e inteligente, ideal
   para deportes caninos" · botón "Gestionar".
2. Nube · Siamés · Hembra · 1 año · 3.1 kg · DISPONIBLE · publicada hace 3 días ·
   incluye kit · "Sociable con niños y otros gatos, para vivir dentro de casa" ·
   botón "Ver publicación".
3. Simón · Mestizo · Macho · 4 años · 18.2 kg · DISPONIBLE · hace 5 días · Lince ·
   "Rescatado y rehabilitado, sociable con perros, busca familia con patio" ·
   botón "Ver publicación".
4. Mango · Golden Retriever · Macho · 2.5 años · ADOPTADO · Familia Fernández ·
   "Final feliz" en verde · "Adoptado en noviembre" · botón "Ver historia".
- Banner punteado al pie: "¿Tienes una mascota lista para adopción?" + botón
  "Publicar mascota".

Derecha:
- "Solicitudes recientes" (3, 2 nuevas):
  1. Lucía Mendoza para Kira · Pendiente · hace 2 días · mensaje "Tengo experiencia
     con Border Collie y salgo a correr todos los días." · teléfono +51 987 445 221 ·
     correo lucia.mendoza@email.com · botones Aprobar / Rechazar.
  2. Pablo Ríos para Kira · Pendiente · mensaje "Vivo en una casa con jardín y dos
     niños mayores." · teléfono +51 955 120 448 · botones Aprobar / Rechazar.
  3. María Fernández para Mango · Aprobada · "Queremos darle un hogar definitivo a
     Mango." · badge verde.
- "Checklist de adopción": seguimiento responsable con 5 pasos, 3 completados:
  entrevista, visita al hogar, contrato, seguimiento a 1 mes, seguimiento a 3 meses.

ESTILO
Más cálido que el resto del sistema, sin perder el orden clínico. Usa teal, purple y
flame con moderación. Tarjetas con emoji grande, badges de estado y botones outline.
Un solo botón primario teal por bloque. Todo en español.
```

---

## Datos clave

- **4 publicaciones**: Kira (en proceso), Nube y Simón (disponibles), Mango (adoptado).
- **3 solicitudes**: Lucía Mendoza y Pablo Ríos (pendientes, Kira), María Fernández
  (aprobada, Mango).
- Kira tiene **16.3 kg**; Nube **3.1 kg**; Simón **18.2 kg**.

## Checklist

- [ ] Se distingue publicación de solicitud.
- [ ] Las solicitudes pendientes tienen acciones claras.
- [ ] La adopción de Mango se celebra sin parecer un estado de error.
- [ ] Los datos de contacto están completos.
- [ ] El tono es cálido pero responsable.
