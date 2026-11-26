import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CalendarDays,
  Clock,
  Pencil,
  Plus,
  Trash2,
  UserRound,
  XCircle,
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
  Tabs,
  Textarea,
  cx,
  useToast,
} from '../components/ui.jsx';
import {
  appointmentTypeLabels,
  formatDate,
  formatTime,
  nowInput,
  relativeDayLabel,
  speciesEmoji,
  statusLabels,
  statusTones,
  toDateTimeInput,
  toDateInput,
} from '../lib/format';

const TYPES = ['CONSULTA', 'VACUNACION', 'CIRUGIA', 'ESTETICA', 'OTRO'];
const STATUSES = ['PENDIENTE', 'CONFIRMADA', 'ATENDIDA', 'CANCELADA'];

const typeTones = {
  CONSULTA: 'navy',
  VACUNACION: 'teal',
  CIRUGIA: 'red',
  ESTETICA: 'amber',
  OTRO: 'slate',
};

const statusSelectTones = {
  PENDIENTE: 'bg-amber-50 text-amber-700 ring-amber-200',
  CONFIRMADA: 'bg-teal-50 text-teal-700 ring-teal-200',
  ATENDIDA: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  CANCELADA: 'bg-red-50 text-red-700 ring-red-200',
};

const emptyForm = () => ({
  petId: '',
  veterinarianId: '',
  dateTime: nowInput(60),
  type: 'CONSULTA',
  reason: '',
  status: 'PENDIENTE',
  notes: '',
});

const filterTabs = [
  { value: 'todas', label: 'Todas' },
  { value: 'hoy', label: 'Hoy' },
  { value: 'proximas', label: 'Próximas' },
  { value: 'pendientes', label: 'Pendientes' },
  { value: 'atendidas', label: 'Atendidas' },
  { value: 'canceladas', label: 'Canceladas' },
];

export default function Appointments() {
  const { isStaff, isTutor } = useAuth();
  const toast = useToast();
  const [searchParams] = useSearchParams();
  const canCreate = isStaff || isTutor;

  const [appointments, setAppointments] = useState([]);
  const [pets, setPets] = useState([]);
  const [vets, setVets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('todas');
  const [search, setSearch] = useState('');

  const [modalOpen, setModalOpen] = useState(
    () => searchParams.get('nueva') === '1' && canCreate,
  );
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [statusUpdating, setStatusUpdating] = useState(null);

  const loadAppointments = useCallback(async () => {
    setLoading(true);
    try {
      const params = { search };
      if (filter === 'hoy') params.date = toDateInput(new Date());
      if (filter === 'proximas') params.upcoming = 'true';
      if (filter === 'pendientes') params.status = 'PENDIENTE';
      if (filter === 'atendidas') params.status = 'ATENDIDA';
      if (filter === 'canceladas') params.status = 'CANCELADA';

      const { data } = await api.get('/appointments', { params });
      setAppointments(data.data);
    } catch (error) {
      toast.error(parseApiError(error, 'No pudimos cargar las citas.'));
    } finally {
      setLoading(false);
    }
  }, [filter, search, toast]);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  useEffect(() => {
    api
      .get('/pets')
      .then(({ data }) => setPets(data.data))
      .catch(() => {});
    api
      .get('/users/staff')
      .then(({ data }) => setVets(data.data))
      .catch(() => {});
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm());
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (appointment) => {
    setEditing(appointment);
    setForm({
      petId: appointment.petId,
      veterinarianId: appointment.veterinarianId || '',
      dateTime: toDateTimeInput(appointment.dateTime),
      type: appointment.type,
      reason: appointment.reason || '',
      status: appointment.status,
      notes: appointment.notes || '',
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
      veterinarianId: form.veterinarianId || null,
      status: isTutor ? 'PENDIENTE' : form.status,
    };
    try {
      if (editing) {
        await api.patch(`/appointments/${editing.id}`, payload);
        toast.success('Cita actualizada correctamente.');
      } else {
        await api.post('/appointments', payload);
        toast.success(
          isTutor
            ? 'Solicitud enviada. La clínica confirmará el horario.'
            : 'Cita agendada correctamente.',
        );
      }
      setModalOpen(false);
      loadAppointments();
    } catch (error) {
      setFormError(parseApiError(error, 'No pudimos guardar la cita.'));
    } finally {
      setSaving(false);
    }
  };

  const changeStatus = async (appointment, status) => {
    setStatusUpdating(appointment.id);
    try {
      await api.patch(`/appointments/${appointment.id}/status`, { status });
      toast.success('Estado de la cita actualizado.');
      loadAppointments();
    } catch (error) {
      toast.error(parseApiError(error, 'No pudimos actualizar el estado.'));
    } finally {
      setStatusUpdating(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/appointments/${deleteTarget.id}`);
      toast.success('Cita eliminada.');
      setDeleteTarget(null);
      loadAppointments();
    } catch (error) {
      toast.error(parseApiError(error, 'No pudimos eliminar la cita.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title={isTutor ? 'Mis citas' : isStaff && !isTutor ? 'Agenda de citas' : 'Mis citas'}
        subtitle={
          isTutor
            ? 'Consulta las citas de tus mascotas y solicita un nuevo horario cuando lo necesites.'
            : 'Organiza consultas, vacunaciones y procedimientos del equipo veterinario.'
        }
        actions={
          canCreate && (
            <Button onClick={openCreate}>
              <Plus size={16} /> {isTutor ? 'Solicitar cita' : 'Nueva cita'}
            </Button>
          )
        }
      />

      <Card className="mb-5 p-4">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <Tabs tabs={filterTabs} value={filter} onChange={setFilter} />
          <SearchInput
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar por mascota, tutor o motivo..."
            className="xl:w-80"
          />
        </div>
        <p className="mt-3 text-xs text-slate-400">
          {loading
            ? 'Cargando agenda...'
            : `${appointments.length} cita${appointments.length === 1 ? '' : 's'} en esta vista`}
          {isTutor ? ' · solo de tus mascotas' : ''}
        </p>
      </Card>

      <Card className="overflow-hidden">
        {loading && appointments.length === 0 ? (
          <PageLoader />
        ) : appointments.length === 0 ? (
          <EmptyState
            icon={<CalendarDays size={26} />}
            title={isTutor ? 'No tienes citas en esta vista' : 'No hay citas en esta vista'}
            description={
              isTutor
                ? 'Cambia los filtros o solicita una nueva cita para tus mascotas.'
                : 'Cambia los filtros o agenda una nueva cita.'
            }
            action={
              canCreate && (
                <Button onClick={openCreate}>
                  <Plus size={16} /> {isTutor ? 'Solicitar cita' : 'Agendar cita'}
                </Button>
              )
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="table-sica">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Mascota</th>
                  <th>Tipo</th>
                  <th>Motivo</th>
                  <th>Veterinario</th>
                  <th>Estado</th>
                  {isStaff && <th className="text-right">Acciones</th>}
                </tr>
              </thead>
              <tbody>
                {appointments.map((appointment) => (
                  <tr key={appointment.id}>
                    <td>
                      <p className="whitespace-nowrap font-semibold text-navy-900">
                        {relativeDayLabel(appointment.dateTime)}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1 whitespace-nowrap text-[11px] text-slate-400">
                        <Clock size={11} /> {formatTime(appointment.dateTime)} ·{' '}
                        {formatDate(appointment.dateTime, { day: '2-digit', month: 'short' })}
                      </p>
                    </td>
                    <td>
                      <div className="flex items-center gap-2.5">
                        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-slate-50 text-lg ring-1 ring-slate-100">
                          {speciesEmoji[appointment.pet.species] || '🐾'}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-navy-900">
                            {appointment.pet.name}
                          </p>
                          <p className="truncate text-[11px] text-slate-400">
                            {appointment.pet.owner?.fullName || 'Sin tutor'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <Badge tone={typeTones[appointment.type]}>
                        {appointmentTypeLabels[appointment.type]}
                      </Badge>
                    </td>
                    <td>
                      <p className="max-w-[240px] truncate text-sm text-slate-700">
                        {appointment.reason}
                      </p>
                      {appointment.notes && (
                        <p className="max-w-[240px] truncate text-[11px] text-slate-400">
                          {appointment.notes}
                        </p>
                      )}
                    </td>
                    <td>
                      {appointment.veterinarian ? (
                        <span className="inline-flex items-center gap-1.5 text-sm text-slate-600">
                          <UserRound size={14} className="text-slate-400" />
                          {appointment.veterinarian.name}
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">Sin asignar</span>
                      )}
                    </td>
                    <td>
                      {isStaff ? (
                        <select
                          value={appointment.status}
                          onChange={(event) => changeStatus(appointment, event.target.value)}
                          disabled={statusUpdating === appointment.id}
                          className={cx(
                            'cursor-pointer rounded-full border-0 py-1 pl-2.5 pr-6 text-[11px] font-semibold outline-none ring-1 ring-inset transition focus:ring-2 disabled:opacity-50',
                            statusSelectTones[appointment.status],
                          )}
                        >
                          {STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {statusLabels[status]}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge tone={statusTones[appointment.status]}>
                            {statusLabels[appointment.status]}
                          </Badge>
                          {isTutor && ['PENDIENTE', 'CONFIRMADA'].includes(appointment.status) && (
                            <button
                              type="button"
                              onClick={() => changeStatus(appointment, 'CANCELADA')}
                              disabled={statusUpdating === appointment.id}
                              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                              title="Cancelar esta cita"
                            >
                              <XCircle size={13} /> Cancelar
                            </button>
                          )}
                        </div>
                      )}
                    </td>
                    {isStaff && (
                      <td>
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => openEdit(appointment)}
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-teal-50 hover:text-teal-700"
                            title="Editar"
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(appointment)}
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                            title="Eliminar"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    )}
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
        title={
          editing ? 'Editar cita' : isTutor ? 'Solicitar una cita' : 'Nueva cita'
        }
        subtitle={
          isTutor
            ? 'Elige la mascota y el horario que prefieras. La clínica confirmará tu solicitud.'
            : 'Selecciona la mascota, el veterinario y el horario de atención.'
        }
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)} disabled={saving}>
              Cancelar
            </Button>
            <Button form="appointment-form" type="submit" loading={saving}>
              {editing ? 'Guardar cambios' : isTutor ? 'Enviar solicitud' : 'Agendar cita'}
            </Button>
          </>
        }
      >
        <form id="appointment-form" onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Mascota" required>
              <Select value={form.petId} onChange={updateField('petId')} required>
                <option value="">Selecciona una mascota</option>
                {pets.map((pet) => (
                  <option key={pet.id} value={pet.id}>
                    {speciesEmoji[pet.species]} {pet.name}
                    {pet.owner ? ` · ${pet.owner.fullName}` : ''}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Veterinario">
              <Select value={form.veterinarianId} onChange={updateField('veterinarianId')}>
                <option value="">Sin asignar</option>
                {vets.map((vet) => (
                  <option key={vet.id} value={vet.id}>
                    {vet.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Fecha y hora" required>
              <Input
                type="datetime-local"
                value={form.dateTime}
                onChange={updateField('dateTime')}
                required
              />
            </Field>
            <Field label="Tipo de atención" required>
              <Select value={form.type} onChange={updateField('type')}>
                {TYPES.map((type) => (
                  <option key={type} value={type}>
                    {appointmentTypeLabels[type]}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Motivo" required className="sm:col-span-2">
              <Input
                value={form.reason}
                onChange={updateField('reason')}
                placeholder="Ej. Control anual y revisión dental"
                required
              />
            </Field>
            {isStaff && (
              <Field label="Estado">
                <Select value={form.status} onChange={updateField('status')}>
                  {STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {statusLabels[status]}
                    </option>
                  ))}
                </Select>
              </Field>
            )}
            <Field label="Notas">
              <Input
                value={form.notes}
                onChange={updateField('notes')}
                placeholder="Indicaciones adicionales"
              />
            </Field>
          </div>
          {isTutor && (
            <p className="rounded-xl bg-teal-50 px-3.5 py-2.5 text-xs leading-5 text-teal-700">
              Tu cita se registrará como <strong>pendiente</strong>. Recepción la confirmará y
              podrás verla en tu calendario.
            </p>
          )}
          <FormError message={formError} />
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Eliminar cita"
        message={`Se eliminará la cita de ${deleteTarget?.pet?.name || 'la mascota'} programada para ${deleteTarget ? `${relativeDayLabel(deleteTarget.dateTime)} a las ${formatTime(deleteTarget.dateTime)}` : ''}.`}
        confirmLabel="Sí, eliminar"
        loading={deleting}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
