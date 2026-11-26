# 12 · Usuarios y roles

**Archivo de referencia:** `screens/12-usuarios.html`
**Rol:** administrador
**Objetivo:** gestionar cuentas, permisos e invitaciones del equipo y tutores.

---

## Prompt para Stitch

```text
Diseña la pantalla "Usuarios y roles" de SICA. Escritorio 1440x1000, sidebar y topbar.

SIDEBAR
- Dashboard, Mascotas, Tutores, Citas, Calendario, Historial clínico, Adopciones,
  Consejos, Inventario, Usuarios y roles (activo).

TOPBAR
- Breadcrumb "Administración / Usuarios y roles".
- Buscador, notificaciones, ayuda, avatar.

ENCABEZADO
- Eyebrow "ADMINISTRACIÓN".
- Título "Usuarios y roles" y subtítulo "5 cuentas activas · acceso controlado por rol".
- Acciones: botón outline "Exportar" y botón primario "Invitar usuario".

FRANJA DE RESUMEN
- 4 mini métricas: 5 usuarios, 1 administrador, 2 veterinarios, 1 tutor.

CUERPO (8 + 4)
Izquierda:
- Tarjeta "Equipo y tutores" con badge "5 activas".
- Tabla: Usuario (avatar + nombre + correo), Rol, Teléfono, Último acceso, Estado,
  Acciones.
  1. Ana Torres · admin@sica.com · Administradora (navy) · +51 987 654 321 ·
     Hoy 08:12 · Activa.
  2. Dr. Carlos Mendoza · vet@sica.com · Veterinario (teal) · +51 976 221 118 ·
     Hoy 07:50 · Activo.
  3. Dra. Paola Ríos · paola@sica.com · Veterinaria (teal) · +51 965 330 207 ·
     Hoy 08:05 · Activa.
  4. Lucía Ramos · recepcion@sica.com · Recepción (ámbar) · +51 954 887 003 ·
     Ayer 18:40 · Activa.
  5. María Fernández · tutor@sica.com · Tutora (purple) · +51 987 112 233 ·
     Ayer 20:15 · Activa.
- Pie: "5 usuarios · todos con correo verificado" y "Acceso protegido con JWT".
- Acciones por fila: editar y menú.

Derecha:
- "Roles del sistema": cuatro tarjetas con badge y descripción.
  Administrador · acceso total.
  Veterinario · clínica + mensajes.
  Recepción · operación diaria.
  Tutor · solo lo propio.
- "Invitar usuario": formulario con nombre completo, correo, select de rol y botón
  primario "Enviar invitación". Aviso: se enviará un correo de activación.
- Nota teal: al crear un usuario Tutor, SICA genera automáticamente su ficha de tutor.
- Botón outline "Ver registro de accesos".

ESTILO
Tabla clara con avatares de rol, badges de color, formulario compacto. Fondo blanco,
tarjetas de 16 px, Inter. Un solo botón primario teal. Todo en español.
```

---

## Datos clave

- **5 usuarios**: Ana Torres (admin), Dr. Carlos Mendoza y Dra. Paola Ríos (veterinarios),
  Lucía Ramos (recepción), María Fernández (tutora).
- **4 roles** con permisos distintos.
- Todos los correos están verificados.

## Checklist

- [ ] Cada rol se identifica por color y texto.
- [ ] La tabla muestra último acceso y estado.
- [ ] El formulario de invitación es claro.
- [ ] La relación Tutor ↔ ficha de tutor se explica.
- [ ] No se muestran contraseñas.
