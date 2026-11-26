import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  Package,
  Pencil,
  Plus,
  SlidersHorizontal,
  TrendingDown,
  Trash2,
  Wallet,
} from 'lucide-react';
import api, { parseApiError } from '../lib/api';
import { useAuth } from '../context/AuthContext.jsx';
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  Field,
  FormError,
  Input,
  Modal,
  PageHeader,
  PageLoader,
  SearchInput,
  Select,
  StatCard,
  Toggle,
  useToast,
} from '../components/ui.jsx';
import {
  categoryLabels,
  categoryTones,
  daysUntil,
  formatCurrency,
  formatDateTime,
  movementLabels,
} from '../lib/format';

const CATEGORIES = ['MEDICAMENTO', 'INSUMO', 'ALIMENTO', 'OTRO'];
const MOVEMENT_TYPES = ['ENTRADA', 'SALIDA', 'AJUSTE'];

const emptyItem = () => ({
  name: '',
  category: 'MEDICAMENTO',
  sku: '',
  unit: 'unidad',
  stock: 0,
  minStock: 0,
  price: 0,
  expiryDate: '',
  supplier: '',
});

const movementIcon = {
  ENTRADA: ArrowDownLeft,
  SALIDA: ArrowUpRight,
  AJUSTE: SlidersHorizontal,
};

const movementTone = {
  ENTRADA: 'bg-emerald-50 text-emerald-600',
  SALIDA: 'bg-red-50 text-red-600',
  AJUSTE: 'bg-amber-50 text-amber-600',
};

export default function Inventory() {
  const { isStaff } = useAuth();
  const toast = useToast();

  const [items, setItems] = useState([]);
  const [stats, setStats] = useState(null);
  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [lowStock, setLowStock] = useState(false);

  const [itemModal, setItemModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyItem);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [movementItem, setMovementItem] = useState(null);
  const [movementForm, setMovementForm] = useState({ type: 'ENTRADA', quantity: '', reason: '' });
  const [savingMovement, setSavingMovement] = useState(false);
  const [movementError, setMovementError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadMovements = useCallback(async () => {
    try {
      const { data } = await api.get('/inventory/movements', { params: { limit: 12 } });
      setMovements(data.data);
    } catch {
      /* silencioso */
    }
  }, []);

  const loadInventory = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/inventory', {
        params: { search, category, lowStock: lowStock ? 'true' : undefined },
      });
      setItems(data.data);
      setStats(data.stats);
    } catch (error) {
      toast.error(parseApiError(error, 'No pudimos cargar el inventario.'));
    } finally {
      setLoading(false);
    }
  }, [search, category, lowStock, toast]);

  useEffect(() => {
    loadInventory();
  }, [loadInventory]);

  useEffect(() => {
    loadMovements();
  }, [loadMovements]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyItem());
    setFormError('');
    setItemModal(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      name: item.name || '',
      category: item.category,
      sku: item.sku || '',
      unit: item.unit || 'unidad',
      stock: item.stock ?? 0,
      minStock: item.minStock ?? 0,
      price: item.price ?? 0,
      expiryDate: item.expiryDate ? item.expiryDate.slice(0, 10) : '',
      supplier: item.supplier || '',
    });
    setFormError('');
    setItemModal(true);
  };

  const updateField = (field) => (event) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setFormError('');
    const payload = { ...form, expiryDate: form.expiryDate || null };
    try {
      if (editing) {
        await api.patch(`/inventory/${editing.id}`, payload);
        toast.success('Insumo actualizado correctamente.');
      } else {
        await api.post('/inventory', payload);
        toast.success('Insumo registrado correctamente.');
      }
      setItemModal(false);
      loadInventory();
    } catch (error) {
      setFormError(parseApiError(error, 'No pudimos guardar el insumo.'));
    } finally {
      setSaving(false);
    }
  };

  const openMovement = (item) => {
    setMovementItem(item);
    setMovementForm({ type: 'ENTRADA', quantity: '', reason: '' });
    setMovementError('');
  };

  const submitMovement = async (event) => {
    event.preventDefault();
    if (!movementItem) return;
    setSavingMovement(true);
    setMovementError('');
    try {
      await api.post(`/inventory/${movementItem.id}/movements`, movementForm);
      toast.success('Movimiento de stock registrado.');
      setMovementItem(null);
      loadInventory();
      loadMovements();
    } catch (error) {
      setMovementError(parseApiError(error, 'No pudimos registrar el movimiento.'));
    } finally {
      setSavingMovement(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/inventory/${deleteTarget.id}`);
      toast.success('Insumo eliminado del inventario.');
      setDeleteTarget(null);
      loadInventory();
      loadMovements();
    } catch (error) {
      toast.error(parseApiError(error, 'No pudimos eliminar el insumo.'));
    } finally {
      setDeleting(false);
    }
  };

  const quantityLabel =
    movementForm.type === 'AJUSTE'
      ? 'Nuevo stock'
      : movementForm.type === 'ENTRADA'
        ? 'Cantidad a ingresar'
        : 'Cantidad a retirar';

  return (
    <div>
      <PageHeader
        title="Inventario"
        subtitle="Controla medicamentos, insumos y alimentos, con alertas de stock y vencimiento."
        actions={
          isStaff && (
            <Button onClick={openCreate}>
              <Plus size={16} /> Nuevo insumo
            </Button>
          )
        }
      />

      <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Insumos"
          value={stats?.total ?? '—'}
          hint="Registrados en el inventario"
          icon={<Package size={21} />}
          tone="navy"
        />
        <StatCard
          label="Stock bajo"
          value={stats?.lowStock ?? '—'}
          hint="En o bajo el mínimo"
          icon={<AlertTriangle size={21} />}
          tone="amber"
        />
        <StatCard
          label="Agotados"
          value={stats?.outOfStock ?? '—'}
          hint="Sin unidades disponibles"
          icon={<TrendingDown size={21} />}
          tone="red"
        />
        <StatCard
          label="Valor del inventario"
          value={formatCurrency(stats?.inventoryValue ?? 0)}
          hint="Stock por precio unitario"
          icon={<Wallet size={21} />}
          tone="teal"
        />
      </div>

      <Card className="mb-5 p-4">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
          <SearchInput
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar por nombre, SKU o proveedor..."
            className="flex-1"
          />
          <div className="flex flex-wrap items-center gap-3">
            <Select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="w-44"
            >
              <option value="">Todas las categorías</option>
              {CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {categoryLabels[item]}
                </option>
              ))}
            </Select>
            <Toggle checked={lowStock} onChange={setLowStock} label="Solo stock bajo" />
          </div>
        </div>
        <p className="mt-3 text-xs text-slate-400">
          {loading
            ? 'Cargando inventario...'
            : `${items.length} insumo${items.length === 1 ? '' : 's'} en esta vista`}
        </p>
      </Card>

      <Card className="overflow-hidden">
        {loading && items.length === 0 ? (
          <PageLoader />
        ) : items.length === 0 ? (
          <EmptyState
            icon={<AlertTriangle size={26} />}
            title="No hay insumos en esta vista"
            description="Cambia los filtros o registra un nuevo insumo."
            action={
              isStaff && (
                <Button onClick={openCreate}>
                  <Plus size={16} /> Registrar insumo
                </Button>
              )
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="table-sica">
              <thead>
                <tr>
                  <th>Insumo</th>
                  <th>Categoría</th>
                  <th>Stock</th>
                  <th>Mínimo</th>
                  <th>Precio</th>
                  <th>Vencimiento</th>
                  {isStaff && <th className="text-right">Acciones</th>}
                </tr>
              </thead>
              <tbody>
                {items.map((item) => {
                  const low = item.stock <= item.minStock;
                  const expiryDays = daysUntil(item.expiryDate);
                  return (
                    <tr key={item.id}>
                      <td>
                        <div>
                          <p className="font-semibold text-navy-900">{item.name}</p>
                          <p className="text-[11px] text-slate-400">
                            {item.sku || 'Sin SKU'}
                            {item.supplier ? ` · ${item.supplier}` : ''}
                          </p>
                        </div>
                      </td>
                      <td>
                        <Badge tone={categoryTones[item.category]}>
                          {categoryLabels[item.category]}
                        </Badge>
                      </td>
                      <td>
                        <div className="flex items-center gap-1.5">
                          <span
                            className={
                              item.stock <= 0
                                ? 'font-bold text-red-600'
                                : low
                                  ? 'font-bold text-amber-600'
                                  : 'font-semibold text-navy-900'
                            }
                          >
                            {item.stock}
                          </span>
                          <span className="text-[11px] text-slate-400">{item.unit}</span>
                          {low && <AlertTriangle size={13} className="text-amber-500" />}
                        </div>
                        <div className="mt-1 h-1.5 w-24 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={
                              item.stock <= 0
                                ? 'h-full bg-red-500'
                                : low
                                  ? 'h-full bg-amber-400'
                                  : 'h-full bg-teal-500'
                            }
                            style={{
                              width: `${Math.min(
                                Math.max(
                                  (item.stock / Math.max(item.minStock * 2, 1)) * 100,
                                  item.stock > 0 ? 6 : 0,
                                ),
                                100,
                              )}%`,
                            }}
                          />
                        </div>
                      </td>
                      <td className="text-slate-500">
                        {item.minStock} {item.unit}
                      </td>
                      <td className="font-medium">{formatCurrency(item.price)}</td>
                      <td>
                        {item.expiryDate ? (
                          <div>
                            <p className="text-xs">{formatDateShort(item.expiryDate)}</p>
                            {expiryDays !== null && expiryDays <= 30 ? (
                              <Badge tone={expiryDays < 0 ? 'red' : 'amber'} className="mt-1">
                                {expiryDays < 0 ? 'Vencido' : `En ${expiryDays} días`}
                              </Badge>
                            ) : null}
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                      {isStaff && (
                        <td>
                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => openMovement(item)}
                              className="rounded-lg p-2 text-slate-400 transition hover:bg-navy-50 hover:text-navy-700"
                              title="Registrar movimiento"
                            >
                              <ArrowLeftRight size={16} />
                            </button>
                            <button
                              type="button"
                              onClick={() => openEdit(item)}
                              className="rounded-lg p-2 text-slate-400 transition hover:bg-teal-50 hover:text-teal-700"
                              title="Editar"
                            >
                              <Pencil size={16} />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(item)}
                              className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                              title="Eliminar"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Card className="mt-5 overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-navy-900">Últimos movimientos</h2>
            <p className="mt-0.5 text-xs text-slate-500">Entradas, salidas y ajustes de stock.</p>
          </div>
          <Badge tone="navy">{movements.length}</Badge>
        </div>
        {movements.length === 0 ? (
          <EmptyState
            icon={<ArrowLeftRight size={24} />}
            title="Sin movimientos registrados"
            description="Los movimientos de stock aparecerán aquí."
          />
        ) : (
          <div className="divide-y divide-slate-100">
            {movements.map((movement) => {
              const Icon = movementIcon[movement.type] || SlidersHorizontal;
              return (
                <div
                  key={movement.id}
                  className="flex flex-wrap items-center gap-3 px-5 py-3 transition hover:bg-slate-50/60"
                >
                  <div
                    className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${movementTone[movement.type]}`}
                  >
                    <Icon size={16} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-navy-900">
                      {movement.item.name}
                    </p>
                    <p className="truncate text-[11px] text-slate-400">
                      {movementLabels[movement.type]} de {movement.quantity} {movement.item.unit}
                      {movement.reason ? ` · ${movement.reason}` : ''}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] font-medium text-slate-500">
                      {movement.user?.name || 'Sistema'}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      {formatDateTime(movement.createdAt)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <Modal
        open={itemModal}
        onClose={() => setItemModal(false)}
        title={editing ? 'Editar insumo' : 'Nuevo insumo'}
        subtitle="Los insumos con stock igual o menor al mínimo generan alertas."
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setItemModal(false)} disabled={saving}>
              Cancelar
            </Button>
            <Button form="item-form" type="submit" loading={saving}>
              {editing ? 'Guardar cambios' : 'Registrar insumo'}
            </Button>
          </>
        }
      >
        <form id="item-form" onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Nombre" required className="sm:col-span-2">
              <Input
                value={form.name}
                onChange={updateField('name')}
                placeholder="Ej. Amoxicilina 500 mg"
                required
              />
            </Field>
            <Field label="Categoría">
              <Select value={form.category} onChange={updateField('category')}>
                {CATEGORIES.map((item) => (
                  <option key={item} value={item}>
                    {categoryLabels[item]}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="SKU / código">
              <Input value={form.sku} onChange={updateField('sku')} placeholder="Ej. MED-001" />
            </Field>
            <Field label="Unidad">
              <Input
                value={form.unit}
                onChange={updateField('unit')}
                placeholder="Ej. caja, frasco, unidad"
              />
            </Field>
            <Field label="Stock actual">
              <Input
                type="number"
                min="0"
                step="0.01"
                value={form.stock}
                onChange={updateField('stock')}
              />
            </Field>
            <Field label="Stock mínimo">
              <Input
                type="number"
                min="0"
                step="0.01"
                value={form.minStock}
                onChange={updateField('minStock')}
              />
            </Field>
            <Field label="Precio unitario (S/)">
              <Input
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={updateField('price')}
              />
            </Field>
            <Field label="Fecha de vencimiento">
              <Input type="date" value={form.expiryDate} onChange={updateField('expiryDate')} />
            </Field>
            <Field label="Proveedor">
              <Input
                value={form.supplier}
                onChange={updateField('supplier')}
                placeholder="Ej. BioVet"
              />
            </Field>
          </div>
          <FormError message={formError} />
        </form>
      </Modal>

      <Modal
        open={Boolean(movementItem)}
        onClose={() => setMovementItem(null)}
        title="Movimiento de stock"
        subtitle={movementItem ? movementItem.name : undefined}
        footer={
          <>
            <Button variant="secondary" onClick={() => setMovementItem(null)} disabled={savingMovement}>
              Cancelar
            </Button>
            <Button form="movement-form" type="submit" loading={savingMovement}>
              Registrar movimiento
            </Button>
          </>
        }
      >
        {movementItem && (
          <form id="movement-form" onSubmit={submitMovement} className="space-y-4">
            <div className="flex flex-wrap items-center gap-3 rounded-xl bg-slate-50 px-4 py-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                  Stock actual
                </p>
                <p className="text-2xl font-extrabold text-navy-900">
                  {movementItem.stock}{' '}
                  <span className="text-sm font-medium text-slate-400">{movementItem.unit}</span>
                </p>
              </div>
              <div className="ml-auto text-right">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                  Stock mínimo
                </p>
                <p className="text-sm font-semibold text-slate-600">
                  {movementItem.minStock} {movementItem.unit}
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Tipo de movimiento" required>
                <Select
                  value={movementForm.type}
                  onChange={(event) =>
                    setMovementForm((current) => ({ ...current, type: event.target.value }))
                  }
                >
                  {MOVEMENT_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {movementLabels[type]}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label={quantityLabel} required>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  value={movementForm.quantity}
                  onChange={(event) =>
                    setMovementForm((current) => ({ ...current, quantity: event.target.value }))
                  }
                  placeholder="0"
                  required
                />
              </Field>
              <Field label="Motivo" className="sm:col-span-2">
                <Input
                  value={movementForm.reason}
                  onChange={(event) =>
                    setMovementForm((current) => ({ ...current, reason: event.target.value }))
                  }
                  placeholder="Ej. Compra a proveedor, receta, ajuste de conteo..."
                />
              </Field>
            </div>
            <FormError message={movementError} />
          </form>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Eliminar insumo"
        message={`Se eliminará ${deleteTarget?.name || 'este insumo'} y su historial de movimientos.`}
        confirmLabel="Sí, eliminar"
        loading={deleting}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}

function formatDateShort(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' });
}
