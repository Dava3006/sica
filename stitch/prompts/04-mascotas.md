# 04 · Mascotas

**Archivo de referencia:** `screens/04-mascotas.html`
**Rol:** clínica / recepción
**Objetivo:** directorio visual de pacientes con filtros, estado y acceso a la ficha.

---

## Prompt para Stitch

```text
Diseña la pantalla "Mascotas" de SICA. Escritorio 1440x1100 con sidebar y topbar.

SIDEBAR
- Dashboard, Mascotas (activo), Tutores, Citas, Calendario, Historial clínico,
  Adopciones, Consejos, Mensajes, Inventario, Usuarios y roles.
- Badge 2 en Mensajes. Pie con Ana Torres.

TOPBAR
- Breadcrumb "Gestión / Mascotas".
- Buscador global, notificaciones, ayuda, avatar.

ENCABEZADO
- Eyebrow "GESTIÓN".
- Título "Mascotas" y subtítulo "11 pacientes registrados en la clínica".
- Acciones: botón outline "Exportar" y botón primario "+ Nueva mascota".

FRANJA DE RESUMEN
- Cuatro mini-métricas dentro de una tarjeta o en línea: 11 total, 7 activos,
  3 en adopción, 1 adoptado. Cada una con punto de color y cifra.

FILTROS (tarjeta blanca)
- Buscador grande: "Buscar por nombre, raza, microchip o tutor…".
- Select "Todas las especies" (Perro, Gato, Ave, Pez, Otro).
- Select "Todos los estados" (Activo, En adopción, Adoptado).
- Toggle de vista tarjetas/lista, con tarjetas activo en teal.

AVISO
- Banner lila suave: "Kira, Nube y Simón buscan un hogar · 2 solicitudes pendientes de
  revisión para Kira." con flecha hacia Adopciones.

GRILLA DE PACIENTES
- 4 columnas en 2xl, 3 en xl, 2 en tablet. Tarjetas blancas con hover elevado.
- Cada tarjeta: emoji de mascota en tile degradado 56 px, nombre 15 px/700, raza · sexo,
  badge de estado, tutor con icono person, franja de 3 datos (edad, peso, sexo) y una
  nota clínica o próxima cita al pie.
- Orden y datos:
  1. Luna · Labrador Retriever · Hembra · 3 años · 24.5 kg · Activa · María Fernández ·
     "Alergia a pollo".
  2. Milo · Mestizo · Macho · 2 años · 4.2 kg · Activo · María Fernández · "Cita hoy 12:00".
  3. Rocky · Bulldog Francés · Macho · 5 años · 12.8 kg · Activo · Jorge Salazar ·
     "Displasia cadera I".
  4. Toby · Beagle · Macho · 2 años · 11.4 kg · Activo · Diego Herrera · "Cita hoy 15:30".
  5. Coco · Amazona · Macho · 6 años · 0.42 kg · Activo · Andrés Paredes · "Chequeo de plumaje".
  6. Burbuja · Goldfish · Hembra · 6 meses · 0.05 kg · Activa · Valentina Cruz ·
     "Revisión de aleta".
  7. Canela · Conejo enano · Hembra · 1 año · 1.6 kg · Activa · Camila Rojas ·
     "Vacuna mixomatosis".
  8. Kira · Border Collie · Hembra · 1.5 años · 16.3 kg · En adopción · sin tutor ·
     "Muy activa".
  9. Nube · Siamés · Hembra · 1 año · 3.1 kg · En adopción · sin tutor · "Sociable con niños".
  10. Simón · Mestizo · Macho · 4 años · 18.2 kg · En adopción · sin tutor · "Rescatado".
  11. Mango · Golden Retriever · Macho · 2.5 años · 28 kg · Adoptado · Familia Fernández.

PIE
- Paginación "Mostrando 1–11 de 11" y controles.

ESTILO
Tarjetas de radio 16 px, mucho aire, badges verde/teal/purple/flame. Emojis como
avatares. Inter. Sin imágenes de stock. Un solo botón primario teal.
```

---

## Datos clave

**11 mascotas** (7 activas, 3 en adopción, 1 adoptada). Tutores: María Fernández (2),
Jorge Salazar, Camila Rojas, Andrés Paredes, Valentina Cruz y Diego Herrera.

## Checklist

- [ ] Se ven las 11 mascotas sin ambigüedad de estado.
- [ ] Los filtros se entienden sin abrirlos.
- [ ] Las tarjetas de adopción no parecen pacientes activos.
- [ ] El aviso de adopción lleva visualmente a la sección correcta.
- [ ] La ficha muestra edad, peso y sexo de un vistazo.
