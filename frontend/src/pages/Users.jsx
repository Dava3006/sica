import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, ShieldCheck, Trash2, UserPlus, Users as UsersIcon } from 'lucide-react';
import api, { parseApiError } from '../lib/api';
import { useAuth } from '../context/AuthContext.jsx';
import {
  Avatar,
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
  Toggle,
  useToast,
} from '../components/ui.jsx';
import { formatDate, roleLabels, roleTones } from '../lib/format';

const ROLES = ['ADMIN', 'VETERINARIO', 'RECEPCION', 'TUTOR'];

const emptyForm = () => ({
  name: '',
  email: '',
  phone: '',
  role: 'VETERINARIO',
  password: '',
  active: true,
});

export default function Users() {
  const { user: currentUser } = useAuth();
  const toast = useToast();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/users', {
        params: { search, role: roleFilter || undefined },
      });
      setUsers(data.data);
    } catch (error) {
      toast.error(parseApiError(error, 'No pudimos cargar los usuarios.'));
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter, toast]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm());
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (user) => {
    setEditing(user);
    setForm({
      name: user.name || '',
      email: user.email || '',
      phone: user.phone || '',
      role: user.role,
      password: '',
      active: user.active,
    });
    setFormError('');
    setModalOpen(true);
  };

  const updateField = (field) => (event) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setFormError('');
    const payload = {
      name: form.name,
      email: form.email,
      phone: form.phone,
      role: form.role,
      ...(editing ? { active: form.active } : {}),
      ...(form.password ? { password: form.password } : {}),
    };
    try {
      if (editing) {
        await api.patch(`/users/${editing.id}`, payload);
        toast.success('Usuario actualizado correctamente.');
      } else {
        await api.post('/users', payload);
        toast.success('Usuario creado correctamente.');
      }
      setModalOpen(false);
      loadUsers();
    } catch (error) {
      setFormError(parseApiError(error, 'No pudimos guardar el usuario.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/users/${deleteTarget.id}`);
      toast.success('Usuario eliminado.');
      setDeleteTarget(null);
      loadUsers();
    } catch (error) {
      toast.error(parseApiError(error, 'No pudimos eliminar el usuario.'));
    } finally {
      setDeleting(false);
    }
  };

  const activeCount = users.filter((user) => user.active).length;

  return (
    <div>
      <PageHeader
        title="Usuarios y roles"
        subtitle="Administra el acceso al sistema. Solo los administradores pueden gestionar cuentas."
        actions={
          <Button onClick={openCreate}>
            <UserPlus size={16} /> Nuevo usuario
          </Button>
        }
      />

      <Card className="mb-5 p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <SearchInput
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar por nombre o email..."
            className="lg:w-96"
          />
          <Select
            value={roleFilter}
            onChange={(event) => setRoleFilter(event.target.value)}
            className="lg:w-48"
          >
            <option value="">Todos los roles</option>
            {ROLES.map((role) => (
              <option key={role} value={role}>
                {roleLabels[role]}
              </option>
            ))}
          </Select>
        </div>
        <p className="mt-3 text-xs text-slate-400">
          {loading
            ? 'Cargando usuarios...'
            : `${users.length} usuario${users.length === 1 ? '' : 's'} · ${activeCount} activo${activeCount === 1 ? '' : 's'}`}
        </p>
      </Card>

      <Card className="overflow-hidden">
        {loading && users.length === 0 ? (
          <PageLoader />
        ) : users.length === 0 ? (
          <EmptyState
            icon={<UsersIcon size={26} />}
            title="No hay usuarios en esta vista"
            description="Cambia los filtros o crea una nueva cuenta."
            action={
              <Button onClick={openCreate}>
                <Plus size={16} /> Crear usuario
              </Button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="table-sica">
              <thead>
                <tr>
                  <th>Usuario</th>
                  <th>Rol</th>
                  <th>Teléfono</th>
                  <th>Estado</th>
                  <th>Creado</th>
                  <th className="text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => {
                  const isSelf = user.id === currentUser?.id;
                  const tone =
                    user.role === 'ADMIN'
                      ? 'navy'
                      : user.role === 'VETERINARIO'
                        ? 'teal'
                        : user.role === 'RECEPCION'
                          ? 'amber'
                          : 'purple';
                  return (
                    <tr key={user.id}>
                      <td>
                        <div className="flex items-center gap-3">
                          <Avatar name={user.name} tone={tone} />
                          <div className="min-w-0">
                            <p className="flex items-center gap-1.5 font-semibold text-navy-900">
                              <span className="truncate">{user.name}</span>
                              {isSelf && <Badge tone="teal">Tú</Badge>}
                            </p>
                            <p className="truncate text-xs text-slate-400">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <Badge tone={roleTones[user.role]}>{roleLabels[user.role]}</Badge>
                      </td>
                      <td className="text-sm text-slate-600">{user.phone || '—'}</td>
                      <td>
                        <Badge tone={user.active ? 'green' : 'slate'}>
                          {user.active ? 'Activo' : 'Inactivo'}
                        </Badge>
                      </td>
                      <td className="text-xs text-slate-500">{formatDate(user.createdAt)}</td>
                      <td>
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => openEdit(user)}
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-teal-50 hover:text-teal-700"
                            title="Editar"
                          >
                            <Pencil size={16} />
                          </button>
                          {!isSelf && (
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(user)}
                              className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                              title="Eliminar"
                            >
                              <Trash2 size={16} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Editar a ${editing.name}` : 'Nuevo usuario'}
        subtitle={
          editing
            ? 'Deja la contraseña vacía para conservar la actual.'
            : 'Define el rol y las credenciales de acceso.'
        }
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)} disabled={saving}>
              Cancelar
            </Button>
            <Button form="user-form" type="submit" loading={saving}>
              {editing ? 'Guardar cambios' : 'Crear usuario'}
            </Button>
          </>
        }
      >
        <form id="user-form" onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Nombre completo" required>
              <Input
                value={form.name}
                onChange={updateField('name')}
                placeholder="Ej. Dra. Paola Ríos"
                required
              />
            </Field>
            <Field label="Email" required>
              <Input
                type="email"
                value={form.email}
                onChange={updateField('email')}
                placeholder="usuario@sica.com"
                required
              />
            </Field>
            <Field label="Teléfono">
              <Input
                value={form.phone}
                onChange={updateField('phone')}
                placeholder="+51 999 999 999"
              />
            </Field>
            <Field label="Rol" required>
              <Select value={form.role} onChange={updateField('role')}>
                {ROLES.map((role) => (
                  <option key={role} value={role}>
                    {roleLabels[role]}
                  </option>
                ))}
              </Select>
            </Field>
            <Field
              label={editing ? 'Nueva contraseña' : 'Contraseña'}
              required={!editing}
              hint="Mínimo 6 caracteres."
              className="sm:col-span-2"
            >
              <Input
                type="password"
                value={form.password}
                onChange={updateField('password')}
                placeholder={editing ? 'Dejar vacío para no cambiar' : '••••••••'}
                required={!editing}
                minLength={6}
              />
            </Field>
          </div>

          {editing && (
            <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-4 py-3">
              <div>
                <p className="flex items-center gap-1.5 text-sm font-semibold text-navy-900">
                  <ShieldCheck size={15} className="text-teal-600" /> Cuenta activa
                </p>
                <p className="text-[11px] text-slate-400">
                  Si se desactiva, el usuario no podrá iniciar sesión.
                </p>
              </div>
              <Toggle
                checked={form.active}
                onChange={(value) => setForm((current) => ({ ...current, active: value }))}
              />
            </div>
          )}

          <FormError message={formError} />
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Eliminar usuario"
        message={`Se eliminará la cuenta de ${deleteTarget?.name || ''}. Las citas e historiales asociados se conservarán sin veterinario asignado.`}
        confirmLabel="Sí, eliminar"
        loading={deleting}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
