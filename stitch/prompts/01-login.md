# 01 · Iniciar sesión

**Archivo de referencia:** `screens/01-login.html`
**Rol:** todos
**Objetivo:** entrada clara y confiable, con acceso por rol y cuentas de demostración.

---

## Prompt para Stitch

```text
Diseña la pantalla de inicio de sesión de SICA, una clínica veterinaria con adopciones.
Formato escritorio 1440x900, sin sidebar.

ESTRUCTURA
- Pantalla dividida 45% formulario / 55% panel de marca.
- Fondo general blanco. Sin topbar ni navegación.
- En el panel de marca usa un degradado navy #122842 → #1B3A5C → #155457 con una
  retícula sutil e iconos grandes de mascota al 5% de opacidad.

COLUMNA IZQUIERDA (formulario)
- Logo SICA arriba: tile teal de 44 px con icono de huella y corazón flame, texto
  "SICA" en 20 px/800 con tracking amplio y subtítulo "CUIDADOS ANIMALES".
- Título "Bienvenido de nuevo" (28 px/800, navy) y subtítulo "Ingresa para gestionar
  el cuidado de las mascotas, sus historias clínicas y las adopciones de SICA."
  (13 px, gris).
- Campo Correo electrónico con icono mail, valor admin@sica.com.
- Campo Contraseña con icono lock y botón de ojo, valor admin123.
- Fila: checkbox "Recordarme" a la izquierda y enlace "¿Olvidaste tu contraseña?" a la derecha.
- Botón primario teal de ancho completo "Iniciar sesión" con flecha.
- Separador "CUENTAS DE DEMOSTRACIÓN".
- Grilla 2x2 de tarjetas clicables:
  Administrador · admin@sica.com (navy),
  Veterinario · vet@sica.com (teal),
  Recepción · recepcion@sica.com (ámbar),
  Tutor · tutor@sica.com (purple).
  Cada una con avatar de iniciales, rol en 11.5 px/600 y correo en 10 px.
- Pie: "SICA · Sistema Integrado de Cuidados Animales · Clínica veterinaria y
  programa de adopciones" en 10.5 px gris.

COLUMNA DERECHA (marca)
- Logo en blanco arriba.
- Pill "CLÍNICA + ADOPCIONES" con punto teal.
- Titular grande en blanco: "Todo el cuidado de tus pacientes, en un solo lugar."
- Párrafo de apoyo sobre historias clínicas, agenda, vacunas, adopciones, mensajería y farmacia.
- Grilla 2x2 de tarjetas glass con iconos: Historial clínico centralizado, Agenda sin
  cruces, Adopciones con seguimiento, Inventario bajo control.
- Franja inferior con tres cifras: 11 Pacientes · 4 Citas hoy · 3 En adopción.

ESTILO
Inter, tarjetas blancas con radio 16 px, inputs de 10 px de radio y foco teal,
sombras suaves, mucho aire. No uses imágenes de stock; usa iconos Material Symbols
Rounded y emojis de mascotas. Todo en español de Perú. El botón "Iniciar sesión" es
visual y lleva al dashboard de administración.
```

---

## Datos de la pantalla

| Rol | Correo | Contraseña |
| --- | --- | --- |
| Administrador | `admin@sica.com` | `admin123` |
| Veterinario | `vet@sica.com` | `vet123` |
| Recepción | `recepcion@sica.com` | `recepcion123` |
| Tutor | `tutor@sica.com` | `tutor123` |

Cifras del panel: **11 pacientes**, **4 citas hoy**, **3 en adopción**.

## Checklist

- [ ] La marca SICA se reconoce sin leer el titular.
- [ ] El foco del formulario es teal y visible.
- [ ] Las cuatro cuentas demo se distinguen por color y rol.
- [ ] El panel derecho no compite con el formulario.
- [ ] No hay sidebar ni topbar.
