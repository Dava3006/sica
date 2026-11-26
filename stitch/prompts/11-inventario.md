# 11 · Inventario

**Archivo de referencia:** `screens/11-inventario.html`
**Rol:** administrador / recepción
**Objetivo:** controlar stock, mínimos, vencimientos y movimientos de la clínica.

---

## Prompt para Stitch

```text
Diseña la pantalla "Inventario" de SICA. Escritorio 1440x1100, sidebar y topbar.

SIDEBAR
- Dashboard, Mascotas, Tutores, Citas, Calendario, Historial clínico, Adopciones,
  Consejos, Inventario (activo), Usuarios y roles.

TOPBAR
- Breadcrumb "Operaciones / Inventario".
- Buscador global, notificaciones, ayuda, avatar.

ENCABEZADO
- Eyebrow "OPERACIONES".
- Título "Inventario" y subtítulo "Medicamentos, insumos y alimentos de la clínica".
- Acciones: botón outline "Exportar" y botón primario "Registrar movimiento".

FRANJA DE 4 KPIs
1. Insumos registrados: 12 · icono inventory_2 · navy.
2. Bajo mínimo: 6 · "requieren reposición" · flame · icono warning.
3. Agotados: 1 · "Gasas estériles" · rose · icono error.
4. Valor del inventario: S/ 3,172 · "Actualizado hace 5 minutos" · teal · icono payments.

FILTROS
- Buscador "Buscar por nombre, SKU o proveedor…".
- Chips o selects: Categoría (Todas, Medicamento, Insumo, Alimento, Otro), Estado
  (Todos, Disponible, Bajo mínimo, Agotado), Proveedor.
- Toggle de vista tabla/tarjetas.

TABLA PRINCIPAL (12 filas)
Columnas: Producto (nombre + proveedor), Categoría, SKU, Stock (cantidad + barra vs
mínimo), Mínimo, Precio, Vence, Estado, Acciones.
Datos:
1. Amoxicilina 500 mg · MED-001 · Medicamento · 18/10 caja · S/ 12.50 ·
   19/09/2027 · VetPerú · Disponible.
2. Vacuna antirrábica · MED-002 · Medicamento · 6/12 frasco · S/ 28.00 ·
   22/05/2027 · BioVet · Bajo mínimo.
3. Meloxicam 5 mg/ml · MED-003 · Medicamento · 4/5 frasco · S/ 35.00 ·
   21/07/2027 · VetPerú · Bajo mínimo.
4. Jeringas 5 ml · INS-001 · Insumo · 30/15 caja · S/ 9.90 · 11/05/2029 ·
   Medical Supply · Disponible.
5. Guantes de nitrilo · INS-002 · Insumo · 8/10 caja · S/ 18.50 · sin vencimiento ·
   Medical Supply · Bajo mínimo.
6. Alimento premium perro 15 kg · ALI-001 · Alimento · 12/6 saco · S/ 89.90 ·
   28/12/2027 · NutriPet · Disponible.
7. Alimento húmedo gato · ALI-002 · Alimento · 48/24 lata · S/ 4.50 · 06/04/2028 ·
   NutriPet · Disponible.
8. Shampoo medicado · INS-003 · Insumo · 3/6 botella · S/ 22.00 · 23/11/2027 ·
   PetCare · Bajo mínimo.
9. Ketamina 50 mg/ml · MED-004 · Medicamento · 2/3 frasco · S/ 48.00 ·
   23/03/2027 · BioVet · Bajo mínimo.
10. Vitaminas caninas · MED-005 · Medicamento · 20/8 frasco · S/ 26.00 ·
    17/01/2028 · NutriPet · Disponible.
11. Arena sanitaria · OTR-001 · Otro · 15/10 bolsa · S/ 14.50 · sin vencimiento ·
    PetCare · Disponible.
12. Gasas estériles · INS-004 · Insumo · 0/10 paquete · S/ 6.50 · 23/10/2028 ·
    Medical Supply · Agotado.

PANEL DERECHO O INFERIOR
- "Movimientos recientes": 5 filas con tipo Entrada/Salida, producto, cantidad,
  motivo y fecha. Ej.: Amoxicilina entrada 20 (compra a proveedor); Vacuna antirrábica
  salida 4 (campaña de vacunación); Gasas salida 5 (curaciones).
- "Próximos vencimientos": Ketamina 120 días, Vacuna antirrábica 180 días,
  Meloxicam 240 días, con barras.

ESTILO
Tabla densa pero clara, filas de 12 px verticales, barras de stock teal/flame/rose,
badges de estado. S/ con dos decimales. Inter. Un solo botón primario teal. Sin
librerías de gráficos.
```

---

## Datos clave

- **12 SKUs**, valor **S/ 3,172.30**.
- **6 bajo mínimo**: Vacuna antirrábica, Meloxicam, Guantes, Shampoo, Ketamina, Gasas.
- **1 agotado**: Gasas estériles (0/10).
- Vencimientos próximos: Ketamina 120 días, antirrábica 180, Meloxicam 240.

## Checklist

- [ ] El estado crítico se ve sin abrir cada fila.
- [ ] La tabla permite comparar stock vs mínimo.
- [ ] Los vencimientos tienen una lectura rápida.
- [ ] El valor del inventario es coherente.
- [ ] Las acciones de reposición son visibles.
