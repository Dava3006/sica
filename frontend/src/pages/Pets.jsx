import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  CalendarDays,
  Eye,
  Pencil,
  Plus,
  Search,
  Stethoscope,
  Syringe,
  Trash2,
  UserRound,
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
  Textarea,
  useToast,
} from '../components/ui.jsx';
import {
  ageFromBirthDate,
  formatDate,
  speciesEmoji,
  statusLabels,
  statusTones,
  toDateInput,
} from '../lib/format';

const SPECIES = ['Perro', 'Gato', 'Ave', 'Pez', 'Otro'];
const STATUSES = ['ACTIVO', 'EN_ADOPCION', 'ADOPTADO', 'FALLECIDO'];

const emptyForm = () => ({
  name: '',
  species: 'Perro',
  breed: '',
  sex: 'MACHO',
  birthDate: '',
  weightKg: '',
  color: '',
  microchip: '',
  status: 'ACTIVO',
  ownerId: '',
  notes: '',
});

function Info({ label, value }) {
  return (
    <div className="rounded-xl bg-slate-50 px-3 py-2.5">
      <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">{label}</p>
      <p className="mt-0.5 text-sm font-semibold text-navy-900">{value || '—'}</p>
    </div>
  );
}

export default function Pets() {
  const { isStaff, isTutor, user } = useAuth();
  const toast = useToast();
  const [searchParams] = useSearchParams();
  const canManage = isStaff || isTutor;

  const [pets, setPets] = useState([]);
  const [owners, setOwners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [species, setSpecies] = useState('');
  const [status, setStatus] = useState('');

  const [modalOpen, setModalOpen] = useState(
    () => searchParams.get('nueva') === '1' && canManage,
  );
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const loadPets = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/pets', { params: { search, species, status } });
      setPets(data.data);
    } catch (error) {
      toast.error(parseApiError(error, 'No pudimos cargar las mascotas.'));
    } finally {
      setLoading(false);
    }
  }, [search, species, status, toast]);

  useEffect(() => {
    loadPets();
  }, [loadPets]);

  useEffect(() => {
    if (!isStaff) return;
    api
      .get('/owners')
      .then(({ data }) => setOwners(data.data))
      .catch(() => {});
  }, [isStaff]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm());
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (pet) => {
    setEditing(pet);
    setForm({
      name: pet.name || '',
      species: pet.species || 'Perro',
      breed: pet.breed || '',
      sex: pet.sex || 'MACHO',
      birthDate: toDateInput(pet.birthDate),
      weightKg: pet.weightKg ?? '',
      color: pet.color || '',
      microchip: pet.microchip || '',
      status: pet.status || 'ACTIVO',
      ownerId: pet.ownerId || '',
      notes: pet.notes || '',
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
      ...form,
      birthDate: form.birthDate || null,
      weightKg: form.weightKg === '' ? null : form.weightKg,
      ownerId: isTutor ? undefined : form.ownerId || null,
    };
    if (isTutor) delete payload.status;
    try {
      if (editing) {
        await api.patch(`/pets/${editing.id}`, payload);
        toast.success('Mascota actualizada correctamente.');
      } else {
        await api.post('/pets', payload);
        toast.success('Mascota registrada correctamente.');
      }
      setModalOpen(false);
      loadPets();
    } catch (error) {
      setFormError(parseApiError(error, 'No pudimos guardar la mascota.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/pets/${deleteTarget.id}`);
      toast.success('Mascota eliminada.');
      setDeleteTarget(null);
      loadPets();
    } catch (error) {
      toast.error(parseApiError(error, 'No pudimos eliminar la mascota.'));
    } finally {
      setDeleting(false);
    }
  };

  const openDetail = async (pet) => {
    setDetailLoading(true);
    setDetail({ id: pet.id, name: pet.name });
    try {
      const { data } = await api.get(`/pets/${pet.id}`);
      setDetail(data.data);
    } catch (error) {
      toast.error(parseApiError(error, 'No pudimos cargar la ficha.'));
      setDetail(null);
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <div>
      <PageHeader
        title={isTutor ? 'Mis mascotas' : 'Mascotas'}
        subtitle={
          isTutor
            ? `Aquí puedes ver y actualizar las mascotas registradas a tu nombre${user?.owner?.fullName ? ` (${user.owner.fullName})` : ''}.`
            : 'Registra y consulta la información de cada paciente, su tutor y su estado de salud.'
        }
        actions={
          canManage && (
            <Button onClick={openCreate}>
              <Plus size={16} /> {isTutor ? 'Agregar mascota' : 'Nueva mascota'}
            </Button>
          )
        }
      />

      <Card className="mb-5 p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <SearchInput
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar por nombre, raza, microchip o tutor..."
            className="flex-1"
          />
          <div className="grid grid-cols-2 gap-2 sm:flex">
            <Select value={species} onChange={(event) => setSpecies(event.target.value)} className="sm:w-44">
              <option value="">Todas las especies</option>
              {SPECIES.map((item) => (
                <option key={item} value={item}>
                  {speciesEmoji[item]} {item}
                </option>
              ))}
            </Select>
            <Select value={status} onChange={(event) => setStatus(event.target.value)} className="sm:w-48">
              <option value="">Todos los estados</option>
              {STATUSES.map((item) => (
                <option key={item} value={item}>
                  {statusLabels[item]}
                </option>
              ))}
            </Select>
          </div>
        </div>
        <p className="mt-3 text-xs text-slate-400">
          {loading
            ? 'Buscando...'
            : `${pets.length} mascota${pets.length === 1 ? '' : 's'} ${isTutor ? 'a tu cargo' : `encontrada${pets.length === 1 ? '' : 's'}`}`}
          {isTutor ? ' · solo se muestran las mascotas vinculadas a tu cuenta' : ''}
        </p>
      </Card>

      <Card className="overflow-hidden">
        {loading && pets.length === 0 ? (
          <PageLoader />
        ) : pets.length === 0 ? (
          <EmptyState
            icon={<Search size={26} />}
            title={isTutor ? 'Aún no tienes mascotas registradas' : 'No encontramos mascotas'}
            description={
              isTutor
                ? 'Agrega tu primera mascota para llevar su ficha, historial y citas.'
                : 'Prueba con otros filtros o registra una nueva mascota.'
            }
            action={
              canManage && (
                <Button onClick={openCreate}>
                  <Plus size={16} /> {isTutor ? 'Agregar mascota' : 'Registrar mascota'}
                </Button>
              )
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="table-sica">
              <thead>
                <tr>
                  <th>Mascota</th>
                  <th>Especie</th>
                  <th>Tutor</th>
                  <th>Edad / Sexo</th>
                  <th>Peso</th>
                  <th>Estado</th>
                  <th className="text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {pets.map((pet) => (
                  <tr key={pet.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-slate-50 text-xl ring-1 ring-slate-100">
                          {speciesEmoji[pet.species] || '🐾'}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-navy-900">{pet.name}</p>
                          <p className="truncate text-xs text-slate-400">
                            {pet.breed || 'Sin raza'}
                            {pet.microchip ? ` · ${pet.microchip}` : ''}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td>{pet.species}</td>
                    <td>
                      {pet.owner ? (
                        <div>
                          <p className="font-medium text-navy-900">{pet.owner.fullName}</p>
                          <p className="text-xs text-slate-400">{pet.owner.phone}</p>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">Sin tutor</span>
                      )}
                    </td>
                    <td>
                      <p className="font-medium">{ageFromBirthDate(pet.birthDate)}</p>
                      <p className="text-xs text-slate-400">
                        {pet.sex === 'MACHO' ? 'Macho' : 'Hembra'}
                      </p>
                    </td>
                    <td>{pet.weightKg != null ? `${pet.weightKg} kg` : '—'}</td>
                    <td>
                      <Badge tone={statusTones[pet.status]}>{statusLabels[pet.status]}</Badge>
                    </td>
                    <td>
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => openDetail(pet)}
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-navy-50 hover:text-navy-700"
                          title="Ver ficha"
                        >
                          <Eye size={16} />
                        </button>
                        {canManage && (
                          <button
                            type="button"
                            onClick={() => openEdit(pet)}
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-teal-50 hover:text-teal-700"
                            title="Editar"
                          >
                            <Pencil size={16} />
                          </button>
                        )}
                        {isStaff && (
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(pet)}
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                            title="Eliminar"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Editar a ${editing.name}` : 'Nueva mascota'}
        subtitle={
          isTutor
            ? 'Completa los datos de tu mascota. Quedará vinculada automáticamente a tu cuenta.'
            : 'Completa los datos del paciente. Solo el nombre, especie y sexo son obligatorios.'
        }
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)} disabled={saving}>
              Cancelar
            </Button>
            <Button form="pet-form" type="submit" loading={saving}>
              {editing ? 'Guardar cambios' : 'Registrar mascota'}
            </Button>
          </>
        }
      >
        <form id="pet-form" onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Nombre" required>
              <Input value={form.name} onChange={updateField('name')} placeholder="Ej. Luna" required />
            </Field>
            <Field label="Especie" required>
              <Select value={form.species} onChange={updateField('species')}>
                {SPECIES.map((item) => (
                  <option key={item} value={item}>
                    {speciesEmoji[item]} {item}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Raza">
              <Input value={form.breed} onChange={updateField('breed')} placeholder="Ej. Labrador" />
            </Field>
            <Field label="Sexo" required>
              <Select value={form.sex} onChange={updateField('sex')}>
                <option value="MACHO">Macho</option>
                <option value="HEMBRA">Hembra</option>
              </Select>
            </Field>
            <Field label="Fecha de nacimiento">
              <Input type="date" value={form.birthDate} onChange={updateField('birthDate')} />
            </Field>
            <Field label="Peso (kg)">
              <Input
                type="number"
                min="0"
                step="0.01"
                value={form.weightKg}
                onChange={updateField('weightKg')}
                placeholder="Ej. 24.5"
              />
            </Field>
            <Field label="Color">
              <Input value={form.color} onChange={updateField('color')} placeholder="Ej. Crema" />
            </Field>
            <Field label="Microchip">
              <Input
                value={form.microchip}
                onChange={updateField('microchip')}
                placeholder="Número de microchip"
              />
            </Field>
            {isStaff && (
              <Field label="Estado">
                <Select value={form.status} onChange={updateField('status')}>
                  {STATUSES.map((item) => (
                    <option key={item} value={item}>
                      {statusLabels[item]}
                    </option>
                  ))}
                </Select>
              </Field>
            )}
            {isStaff ? (
              <Field label="Tutor">
                <Select value={form.ownerId} onChange={updateField('ownerId')}>
                  <option value="">Sin tutor asignado</option>
                  {owners.map((owner) => (
                    <option key={owner.id} value={owner.id}>
                      {owner.fullName}
                    </option>
                  ))}
                </Select>
              </Field>
            ) : (
              <Field label="Tutor">
                <Input value={user?.owner?.fullName || 'Vinculado a tu cuenta'} disabled />
              </Field>
            )}
          </div>
          <Field label="Notas">
            <Textarea
              value={form.notes}
              onChange={updateField('notes')}
              placeholder="Alergias, condiciones especiales, observaciones..."
            />
          </Field>
          <FormError message={formError} />
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Eliminar mascota"
        message={`Se eliminará a ${deleteTarget?.name || ''} junto con sus citas e historial clínico. Esta acción no se puede deshacer.`}
        confirmLabel="Sí, eliminar"
        loading={deleting}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />

      <Modal
        open={Boolean(detail)}
        onClose={() => setDetail(null)}
        title={detail ? `Ficha de ${detail.name}` : 'Ficha de la mascota'}
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDetail(null)}>
              Cerrar
            </Button>
            {canManage && detail?.name && (
              <Button
                onClick={() => {
                  const current = detail;
                  setDetail(null);
                  openEdit(current);
                }}
              >
                <Pencil size={15} /> Editar ficha
              </Button>
            )}
          </>
        }
      >
        {detailLoading ? (
          <PageLoader />
        ) : detail ? (
          <div className="space-y-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="grid h-20 w-20 shrink-0 place-items-center rounded-2xl bg-slate-50 text-5xl ring-1 ring-slate-100">
                {speciesEmoji[detail.species] || '🐾'}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-xl font-extrabold text-navy-900">{detail.name}</h3>
                  <Badge tone={statusTones[detail.status]}>{statusLabels[detail.status]}</Badge>
                </div>
                <p className="mt-0.5 text-sm text-slate-500">
                  {detail.species}
                  {detail.breed ? ` · ${detail.breed}` : ''} ·{' '}
                  {detail.sex === 'MACHO' ? 'Macho' : 'Hembra'} · {ageFromBirthDate(detail.birthDate)}
                </p>
                {detail.owner && (
                  <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                    <UserRound size={13} /> {detail.owner.fullName} · {detail.owner.phone}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <Info label="Nacimiento" value={formatDate(detail.birthDate)} />
              <Info label="Peso" value={detail.weightKg != null ? `${detail.weightKg} kg` : null} />
              <Info label="Color" value={detail.color} />
              <Info label="Microchip" value={detail.microchip} />
            </div>

            {detail.notes && (
              <div className="rounded-xl border border-amber-100 bg-amber-50/60 px-4 py-3 text-sm text-amber-800">
                <span className="font-semibold">Notas: </span>
                {detail.notes}
              </div>
            )}

            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-slate-100">
                <div className="flex items-center gap-2 border-b border-slate-100 px-4 py-3">
                  <Stethoscope size={16} className="text-teal-600" />
                  <h4 className="text-sm font-bold text-navy-900">Últimas consultas</h4>
                </div>
                <div className="divide-y divide-slate-100">
                  {detail.clinicalRecords.length === 0 ? (
                    <p className="px-4 py-4 text-xs text-slate-400">Sin consultas registradas.</p>
                  ) : (
                    detail.clinicalRecords.slice(0, 4).map((record) => (
                      <div key={record.id} className="px-4 py-3">
                        <p className="text-xs font-semibold text-navy-900">{record.diagnosis}</p>
                        <p className="mt-0.5 text-[11px] text-slate-500">{record.reason}</p>
                        <p className="mt-0.5 text-[10px] text-slate-400">
                          {formatDate(record.dateTime)} · {record.veterinarian?.name || 'Sin veterinario'}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-slate-100">
                <div className="flex items-center gap-2 border-b border-slate-100 px-4 py-3">
                  <Syringe size={16} className="text-flame-500" />
                  <h4 className="text-sm font-bold text-navy-900">Vacunas</h4>
                </div>
                <div className="divide-y divide-slate-100">
                  {detail.vaccinations.length === 0 ? (
                    <p className="px-4 py-4 text-xs text-slate-400">Sin vacunas registradas.</p>
                  ) : (
                    detail.vaccinations.slice(0, 4).map((vaccination) => (
                      <div key={vaccination.id} className="px-4 py-3">
                        <p className="text-xs font-semibold text-navy-900">{vaccination.vaccine}</p>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          Aplicada: {formatDate(vaccination.appliedAt)}
                        </p>
                        {vaccination.nextDoseAt && (
                          <p className="mt-0.5 text-[10px] text-slate-400">
                            Próxima dosis: {formatDate(vaccination.nextDoseAt)}
                          </p>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-100">
              <div className="flex items-center gap-2 border-b border-slate-100 px-4 py-3">
                <CalendarDays size={16} className="text-navy-600" />
                <h4 className="text-sm font-bold text-navy-900">Citas recientes</h4>
                <Link
                  to="/citas"
                  className="ml-auto text-[11px] font-semibold text-teal-700 hover:text-teal-800"
                >
                  Ver agenda
                </Link>
              </div>
              <div className="divide-y divide-slate-100">
                {detail.appointments.length === 0 ? (
                  <p className="px-4 py-4 text-xs text-slate-400">Sin citas registradas.</p>
                ) : (
                  detail.appointments.slice(0, 4).map((appointment) => (
                    <div
                      key={appointment.id}
                      className="flex flex-wrap items-center justify-between gap-2 px-4 py-3"
                    >
                      <div>
                        <p className="text-xs font-semibold text-navy-900">{appointment.reason}</p>
                        <p className="mt-0.5 text-[10px] text-slate-400">
                          {formatDate(appointment.dateTime)} ·{' '}
                          {appointment.veterinarian?.name || 'Sin veterinario'}
                        </p>
                      </div>
                      <Badge tone={statusTones[appointment.status]}>
                        {statusLabels[appointment.status]}
                      </Badge>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
