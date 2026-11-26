import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Mail,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import api, { parseApiError } from '../lib/api';
import { useAuth } from '../context/AuthContext.jsx';
import {
  Avatar,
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
  Textarea,
  useToast,
} from '../components/ui.jsx';
import { speciesEmoji } from '../lib/format';

const emptyForm = () => ({
  fullName: '',
  documentId: '',
  phone: '',
  email: '',
  address: '',
  notes: '',
});

export default function Owners() {
  const { isStaff } = useAuth();
  const toast = useToast();

  const [owners, setOwners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadOwners = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/owners', { params: { search } });
      setOwners(data.data);
    } catch (error) {
      toast.error(parseApiError(error, 'No pudimos cargar los tutores.'));
    } finally {
      setLoading(false);
    }
  }, [search, toast]);

  useEffect(() => {
    loadOwners();
  }, [loadOwners]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm());
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (owner) => {
    setEditing(owner);
    setForm({
      fullName: owner.fullName || '',
      documentId: owner.documentId || '',
      phone: owner.phone || '',
      email: owner.email || '',
      address: owner.address || '',
      notes: owner.notes || '',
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
    try {
      if (editing) {
        await api.patch(`/owners/${editing.id}`, form);
        toast.success('Tutor actualizado correctamente.');
      } else {
        await api.post('/owners', form);
        toast.success('Tutor registrado correctamente.');
      }
      setModalOpen(false);
      loadOwners();
    } catch (error) {
      setFormError(parseApiError(error, 'No pudimos guardar el tutor.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/owners/${deleteTarget.id}`);
      toast.success('Tutor eliminado. Sus mascotas quedaron sin tutor asignado.');
      setDeleteTarget(null);
      loadOwners();
    } catch (error) {
      toast.error(parseApiError(error, 'No pudimos eliminar el tutor.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Tutores"
        subtitle="Directorio de personas responsables de las mascotas registradas en SICA."
        actions={
          isStaff && (
            <Button onClick={openCreate}>
              <Plus size={16} /> Nuevo tutor
            </Button>
          )
        }
      />

      <Card className="mb-5 p-4">
        <SearchInput
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Buscar por nombre, teléfono, email o documento..."
        />
        <p className="mt-3 text-xs text-slate-400">
          {loading ? 'Buscando...' : `${owners.length} tutor${owners.length === 1 ? '' : 'es'} registrado${owners.length === 1 ? '' : 's'}`}
        </p>
      </Card>

      {loading && owners.length === 0 ? (
        <PageLoader />
      ) : owners.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Search size={26} />}
            title="No encontramos tutores"
            description="Prueba con otro término o registra un nuevo tutor."
            action={
              isStaff && (
                <Button onClick={openCreate}>
                  <Plus size={16} /> Registrar tutor
                </Button>
              )
            }
          />
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {owners.map((owner) => (
            <Card key={owner.id} className="flex flex-col p-5 transition hover:shadow-md">
              <div className="flex items-start gap-3">
                <Avatar name={owner.fullName} size="lg" tone="teal" />
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-base font-bold text-navy-900">{owner.fullName}</h3>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {owner.documentId ? `Doc. ${owner.documentId}` : 'Sin documento'}
                  </p>
                  <p className="mt-1 text-[11px] font-medium text-teal-700">
                    {owner.pets.length} mascota{owner.pets.length === 1 ? '' : 's'}
                  </p>
                </div>
                {isStaff && (
                  <div className="flex shrink-0 gap-0.5">
                    <button
                      type="button"
                      onClick={() => openEdit(owner)}
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-teal-50 hover:text-teal-700"
                      title="Editar"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(owner)}
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                      title="Eliminar"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                )}
              </div>

              <div className="mt-4 space-y-1.5 text-xs text-slate-600">
                <p className="flex items-center gap-2">
                  <Phone size={13} className="shrink-0 text-slate-400" /> {owner.phone}
                </p>
                {owner.email && (
                  <p className="flex items-center gap-2">
                    <Mail size={13} className="shrink-0 text-slate-400" />
                    <span className="truncate">{owner.email}</span>
                  </p>
                )}
                {owner.address && (
                  <p className="flex items-start gap-2">
                    <MapPin size={13} className="mt-0.5 shrink-0 text-slate-400" />
                    <span className="line-clamp-2">{owner.address}</span>
                  </p>
                )}
              </div>

              <div className="mt-4 flex flex-1 flex-wrap content-start gap-1.5 border-t border-slate-100 pt-3">
                {owner.pets.length === 0 ? (
                  <span className="text-[11px] text-slate-400">Sin mascotas registradas</span>
                ) : (
                  owner.pets.map((pet) => (
                    <Link
                      key={pet.id}
                      to={`/mascotas?search=${encodeURIComponent(pet.name)}`}
                      className="inline-flex items-center gap-1 rounded-full bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600 ring-1 ring-inset ring-slate-200 transition hover:bg-teal-50 hover:text-teal-700 hover:ring-teal-200"
                    >
                      {speciesEmoji[pet.species] || '🐾'} {pet.name}
                    </Link>
                  ))
                )}
              </div>

              {owner.notes && (
                <p className="mt-3 line-clamp-2 rounded-lg bg-amber-50/70 px-3 py-2 text-[11px] text-amber-800">
                  {owner.notes}
                </p>
              )}
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Editar a ${editing.fullName}` : 'Nuevo tutor'}
        subtitle="Datos de contacto del responsable de la mascota."
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)} disabled={saving}>
              Cancelar
            </Button>
            <Button form="owner-form" type="submit" loading={saving}>
              {editing ? 'Guardar cambios' : 'Registrar tutor'}
            </Button>
          </>
        }
      >
        <form id="owner-form" onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Nombre completo" required className="sm:col-span-2">
              <Input
                value={form.fullName}
                onChange={updateField('fullName')}
                placeholder="Ej. María Fernández"
                required
              />
            </Field>
            <Field label="Documento de identidad">
              <Input
                value={form.documentId}
                onChange={updateField('documentId')}
                placeholder="Ej. 45872133"
              />
            </Field>
            <Field label="Teléfono" required>
              <Input
                value={form.phone}
                onChange={updateField('phone')}
                placeholder="Ej. +51 987 112 233"
                required
              />
            </Field>
            <Field label="Email">
              <Input
                type="email"
                value={form.email}
                onChange={updateField('email')}
                placeholder="tutor@email.com"
              />
            </Field>
            <Field label="Dirección">
              <Input
                value={form.address}
                onChange={updateField('address')}
                placeholder="Calle, número, distrito"
              />
            </Field>
          </div>
          <Field label="Notas">
            <Textarea
              value={form.notes}
              onChange={updateField('notes')}
              placeholder="Preferencias de contacto, observaciones..."
            />
          </Field>
          <FormError message={formError} />
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Eliminar tutor"
        message={`Se eliminará a ${deleteTarget?.fullName || ''}. Sus mascotas no se eliminarán, pero quedarán sin tutor asignado.`}
        confirmLabel="Sí, eliminar"
        loading={deleting}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
