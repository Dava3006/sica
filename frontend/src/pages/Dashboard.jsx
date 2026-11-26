import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  CalendarDays,
  CalendarRange,
  ChevronRight,
  Clock,
  HeartHandshake,
  Lightbulb,
  Mail,
  MapPin,
  MessageCircle,
  Package,
  PawPrint,
  Pencil,
  Phone,
  Plus,
  Siren,
  Stethoscope,
  Syringe,
  TrendingUp,
  UserRound,
} from 'lucide-react';
import api, { parseApiError } from '../lib/api';
import { useAuth } from '../context/AuthContext.jsx';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Field,
  FormError,
  Input,
  Modal,
  PageHeader,
  PageLoader,
  StatCard,
  Textarea,
  useToast,
} from '../components/ui.jsx';
import {
  ageFromBirthDate,
  daysUntil,
  formatCurrency,
  formatDate,
  formatTime,
  relativeDayLabel,
  speciesColors,
  speciesEmoji,
  statusLabels,
  statusTones,
} from '../lib/format';

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Buenos días';
  if (hour < 19) return 'Buenas tardes';
  return 'Buenas noches';
}

function DateBox({ value }) {
  const date = new Date(value);
  return (
    <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl bg-navy-50 text-navy-800">
      <span className="text-base font-extrabold leading-none">{date.getDate()}</span>
      <span className="mt-0.5 text-[9px] font-bold uppercase text-navy-500">
        {date.toLocaleDateString('es-PE', { month: 'short' }).replace('.', '')}
      </span>
    </div>
  );
}

function UpcomingList({ appointments, emptyTitle, emptyDescription, emptyAction }) {
  if (appointments.length === 0) {
    return (
      <EmptyState
        icon={<CalendarDays size={24} />}
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    );
  }
  return (
    <div className="divide-y divide-slate-100">
      {appointments.map((appointment) => (
        <div
          key={appointment.id}
          className="flex items-center gap-3 px-5 py-3.5 transition hover:bg-slate-50/70"
        >
          <DateBox value={appointment.dateTime} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="truncate text-sm font-semibold text-navy-900">
                {speciesEmoji[appointment.pet.species]} {appointment.pet.name}
              </p>
              <Badge tone={statusTones[appointment.status]}>
                {statusLabels[appointment.status]}
              </Badge>
            </div>
            <p className="mt-0.5 truncate text-xs text-slate-500">
              {appointment.reason}
              {appointment.pet.owner ? ` · ${appointment.pet.owner.fullName}` : ''}
            </p>
          </div>
          <div className="hidden shrink-0 text-right sm:block">
            <p className="text-xs font-semibold text-navy-900">
              {relativeDayLabel(appointment.dateTime)}
            </p>
            <p className="mt-0.5 flex items-center justify-end gap-1 text-[11px] text-slate-400">
              <Clock size={11} /> {formatTime(appointment.dateTime)}
              {appointment.veterinarian ? ` · ${appointment.veterinarian.name}` : ''}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Tutor                                                               */
/* ------------------------------------------------------------------ */

function TutorProfileCard() {
  const toast = useToast();
  const [profile, setProfile] = useState(null);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    fullName: '',
    documentId: '',
    phone: '',
    email: '',
    address: '',
    notes: '',
  });

  useEffect(() => {
    let alive = true;
    api
      .get('/owners/me')
      .then(({ data }) => {
        if (alive) setProfile(data.data);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const openEditor = () => {
    if (!profile) return;
    setForm({
      fullName: profile.fullName || '',
      documentId: profile.documentId || '',
      phone: profile.phone || '',
      email: profile.email || '',
      address: profile.address || '',
      notes: profile.notes || '',
    });
    setError('');
    setOpen(true);
  };

  const updateField = (key) => (event) =>
    setForm((previous) => ({ ...previous, [key]: event.target.value }));

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const { data } = await api.patch('/owners/me', {
        ...form,
        documentId: form.documentId || null,
        email: form.email || null,
        address: form.address || null,
        notes: form.notes || null,
      });
      setProfile((previous) => ({ ...previous, ...data.data }));
      setOpen(false);
      toast.success('Tus datos de contacto se actualizaron.');
    } catch (requestError) {
      setError(parseApiError(requestError, 'No pudimos guardar tus datos.'));
    } finally {
      setSaving(false);
    }
  };

  const rows = profile
    ? [
        { icon: Mail, label: 'Correo', value: profile.email || 'Sin registrar' },
        { icon: Phone, label: 'Teléfono', value: profile.phone || 'Sin registrar' },
        { icon: MapPin, label: 'Dirección', value: profile.address || 'Sin registrar' },
        { icon: UserRound, label: 'Documento', value: profile.documentId || 'Sin registrar' },
      ]
    : [];

  return (
    <>
      <Card className="overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-navy-900">Mis datos de contacto</h2>
            <p className="mt-0.5 text-xs text-slate-500">Así te contacta la clínica.</p>
          </div>
          <Button size="sm" variant="ghost" onClick={openEditor} disabled={!profile}>
            <Pencil size={14} /> Editar
          </Button>
        </div>
        {!profile ? (
          <p className="px-5 py-6 text-center text-xs text-slate-400">
            Tu cuenta aún no está vinculada a una ficha de tutor. Contacta a recepción.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {rows.map((row) => (
              <div key={row.label} className="flex items-center gap-3 px-5 py-2.5">
                <row.icon size={15} className="shrink-0 text-teal-600" />
                <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  {row.label}
                </span>
                <span className="ml-auto truncate text-xs font-medium text-navy-900">
                  {row.value}
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Mis datos de contacto"
        subtitle="Mantener estos datos al día agiliza la confirmación de tus citas."
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button form="tutor-profile-form" type="submit" loading={saving}>
              Guardar cambios
            </Button>
          </>
        }
      >
        <form id="tutor-profile-form" onSubmit={save} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Nombre completo">
              <Input value={form.fullName} onChange={updateField('fullName')} required />
            </Field>
            <Field label="Documento">
              <Input
                value={form.documentId}
                onChange={updateField('documentId')}
                placeholder="DNI / CE"
              />
            </Field>
            <Field label="Teléfono">
              <Input value={form.phone} onChange={updateField('phone')} required />
            </Field>
            <Field label="Correo">
              <Input
                type="email"
                value={form.email}
                onChange={updateField('email')}
                placeholder="tucorreo@email.com"
              />
            </Field>
          </div>
          <Field label="Dirección">
            <Input value={form.address} onChange={updateField('address')} />
          </Field>
          <Field label="Notas para la clínica">
            <Textarea
              value={form.notes}
              onChange={updateField('notes')}
              rows={3}
              placeholder="Preferencias de contacto, indicaciones especiales..."
            />
          </Field>
          <FormError message={error} />
        </form>
      </Modal>
    </>
  );
}

function TutorDashboard({ stats, user }) {
  const { counts, myAdoptionRequests, availableAdoptionsList, nextVaccinations } = stats;
  const firstName = user?.name?.split(' ')[0] || '';

  return (
    <div className="space-y-5">
      <PageHeader
        title={`${greeting()}, ${firstName} 👋`}
        subtitle={`Tienes ${counts.pets} mascota${counts.pets === 1 ? '' : 's'} registrada${counts.pets === 1 ? '' : 's'}, ${counts.todayAppointments} cita${counts.todayAppointments === 1 ? '' : 's'} hoy y ${counts.pendingAppointments} próxima${counts.pendingAppointments === 1 ? '' : 's'}.`}
        actions={
          <>
            <Link to="/mascotas?nueva=1">
              <Button variant="secondary">
                <Plus size={16} /> Agregar mascota
              </Button>
            </Link>
            <Link to="/citas?nueva=1">
              <Button>
                <CalendarDays size={16} /> Solicitar cita
              </Button>
            </Link>
          </>
        }
      />

      <Card className="flex flex-col gap-3 border-red-200 bg-gradient-to-r from-red-50 via-white to-white p-4 sm:flex-row sm:items-center">
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-red-600 text-white">
          <Siren size={20} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-red-800">
            ¿Tu mascota necesita atención urgente?
          </p>
          <p className="mt-0.5 text-xs leading-5 text-red-700">
            Escríbele al veterinario por el canal de emergencia. Cada mensaje pedirá confirmación
            porque está reservado solo para urgencias.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/mensajes">
            <Button variant="secondary">
              <MessageCircle size={15} /> Mensajes
            </Button>
          </Link>
          <Link to="/mensajes?emergencia=1">
            <Button variant="danger">
              <Siren size={15} /> Emergencia
            </Button>
          </Link>
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Mis mascotas"
          value={counts.pets}
          hint="Registradas a tu nombre"
          icon={<PawPrint size={21} />}
          tone="navy"
        />        <StatCard
          label="Citas de hoy"
          value={counts.todayAppointments}
          hint="Agenda de tus mascotas"
          icon={<CalendarDays size={21} />}
          tone="teal"
        />
        <StatCard
          label="Próximas citas"
          value={counts.pendingAppointments}
          hint="Pendientes o confirmadas"
          icon={<Clock size={21} />}
          tone="amber"
        />
        <StatCard
          label="Mis solicitudes"
          value={counts.pendingRequests}
          hint="Solicitudes de adopción enviadas"
          icon={<HeartHandshake size={21} />}
          tone="purple"
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <div className="space-y-5 xl:col-span-2">
          <Card className="overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
              <div>
                <h2 className="text-base font-bold text-navy-900">Mis mascotas</h2>
                <p className="mt-0.5 text-xs text-slate-500">Fichas y datos principales.</p>
              </div>
              <Link
                to="/mascotas"
                className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800"
              >
                Ver todas <ChevronRight size={14} />
              </Link>
            </div>
            {stats.recentPets.length === 0 ? (
              <EmptyState
                icon={<PawPrint size={24} />}
                title="Todavía no tienes mascotas registradas"
                description="Agrega tu primera mascota para llevar su historial, vacunas y citas."
                action={
                  <Link to="/mascotas?nueva=1">
                    <Button>
                      <Plus size={16} /> Agregar mi primera mascota
                    </Button>
                  </Link>
                }
              />
            ) : (
              <div className="divide-y divide-slate-100">
                {stats.recentPets.map((pet) => (
                  <Link
                    key={pet.id}
                    to={`/mascotas?search=${encodeURIComponent(pet.name)}`}
                    className="flex items-center gap-3 px-5 py-3.5 transition hover:bg-slate-50/70"
                  >
                    <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-slate-50 text-2xl ring-1 ring-slate-100">
                      {speciesEmoji[pet.species] || '🐾'}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-navy-900">{pet.name}</p>
                      <p className="truncate text-xs text-slate-500">
                        {pet.species}
                        {pet.breed ? ` · ${pet.breed}` : ''} · {ageFromBirthDate(pet.birthDate)}
                      </p>
                    </div>
                    <Badge tone={statusTones[pet.status]}>{statusLabels[pet.status]}</Badge>
                    <ChevronRight size={15} className="shrink-0 text-slate-300" />
                  </Link>
                ))}
              </div>
            )}
          </Card>

          <Card className="overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
              <div>
                <h2 className="text-base font-bold text-navy-900">Próximas citas</h2>
                <p className="mt-0.5 text-xs text-slate-500">Citas pendientes y confirmadas.</p>
              </div>
              <Link
                to="/calendario"
                className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800"
              >
                Calendario <ChevronRight size={14} />
              </Link>
            </div>
            <UpcomingList
              appointments={stats.upcoming}
              emptyTitle="Sin citas próximas"
              emptyDescription="Solicita una cita para el cuidado de tus mascotas."
              emptyAction={
                <Link to="/citas?nueva=1">
                  <Button>
                    <Plus size={16} /> Solicitar cita
                  </Button>
                </Link>
              }
            />
          </Card>
        </div>

        <div className="space-y-5">
          <Card className="overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
              <div>
                <h2 className="text-base font-bold text-navy-900">Mis solicitudes de adopción</h2>
                <p className="mt-0.5 text-xs text-slate-500">Seguimiento de tus procesos.</p>
              </div>
              <Badge tone="purple">{myAdoptionRequests.length}</Badge>
            </div>
            {myAdoptionRequests.length === 0 ? (
              <EmptyState
                icon={<HeartHandshake size={24} />}
                title="Aún no has solicitado una adopción"
                description="Explora las mascotas disponibles en el módulo de adopciones."
                action={
                  <Link to="/adopciones">
                    <Button size="sm" variant="secondary">
                      Ver adopciones
                    </Button>
                  </Link>
                }
              />
            ) : (
              <div className="divide-y divide-slate-100">
                {myAdoptionRequests.slice(0, 4).map((request) => (
                  <Link
                    key={request.id}
                    to="/adopciones"
                    className="flex items-center gap-3 px-5 py-3 transition hover:bg-slate-50/70"
                  >
                    <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-teal-50 text-lg">
                      {speciesEmoji[request.adoption.pet.species] || '🐾'}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-navy-900">
                        {request.adoption.pet.name}
                      </p>
                      <p className="truncate text-[11px] text-slate-500">
                        {request.adoption.title}
                      </p>
                    </div>
                    <Badge tone={statusTones[request.status]}>
                      {statusLabels[request.status]}
                    </Badge>
                  </Link>
                ))}
              </div>
            )}
          </Card>

          <Card className="overflow-hidden">
            <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-4">
              <Syringe size={16} className="text-flame-500" />
              <div>
                <h2 className="text-base font-bold text-navy-900">Próximas vacunas</h2>
                <p className="mt-0.5 text-xs text-slate-500">Dosis programadas de tus mascotas.</p>
              </div>
            </div>
            {nextVaccinations.length === 0 ? (
              <p className="px-5 py-6 text-center text-xs text-slate-400">
                No hay dosis próximas registradas.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {nextVaccinations.map((vaccination) => {
                  const remaining = daysUntil(vaccination.nextDoseAt);
                  return (
                    <div
                      key={vaccination.id}
                      className="flex items-center gap-3 px-5 py-3"
                    >
                      <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-flame-50 text-lg">
                        {speciesEmoji[vaccination.pet.species] || '🐾'}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-navy-900">
                          {vaccination.vaccine}
                        </p>
                        <p className="truncate text-[11px] text-slate-500">
                          {vaccination.pet.name} · {formatDate(vaccination.nextDoseAt)}
                        </p>
                      </div>
                      <Badge tone={remaining !== null && remaining <= 15 ? 'amber' : 'slate'}>
                        {remaining === null
                          ? 'Programada'
                          : remaining <= 0
                            ? 'Hoy'
                            : `En ${remaining} d`}
                      </Badge>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          <Card className="overflow-hidden bg-gradient-to-br from-teal-600 to-teal-800 p-5 text-white">
            <div className="flex items-center gap-2 text-teal-100">
              <Lightbulb size={16} />
              <p className="text-[10px] font-bold uppercase tracking-[0.16em]">Cuidado diario</p>
            </div>
            <h3 className="mt-2 text-base font-bold">Consejos para tus mascotas</h3>
            <p className="mt-1 text-xs leading-5 text-teal-50">
              Alimentación, salud, higiene y bienestar con recomendaciones prácticas para cada especie.
            </p>
            <Link to="/consejos" className="mt-3 inline-flex">
              <Button size="sm" variant="secondary" className="border-white/20 bg-white/10 text-white hover:bg-white/20">
                Ver consejos <ChevronRight size={14} />
              </Button>
            </Link>
          </Card>

          <TutorProfileCard />
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-navy-900">Mascotas que buscan hogar</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {counts.availableAdoptions} mascota{counts.availableAdoptions === 1 ? '' : 's'} disponible{counts.availableAdoptions === 1 ? '' : 's'} para adopción.
            </p>
          </div>
          <Link
            to="/adopciones"
            className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800"
          >
            Ver adopciones <ChevronRight size={14} />
          </Link>
        </div>
        {availableAdoptionsList.length === 0 ? (
          <EmptyState
            icon={<HeartHandshake size={24} />}
            title="No hay adopciones disponibles ahora"
            description="Vuelve pronto para conocer nuevos integrantes que buscan familia."
          />
        ) : (
          <div className="grid gap-4 p-5 md:grid-cols-3">
            {availableAdoptionsList.map((adoption) => (
              <Link
                key={adoption.id}
                to="/adopciones"
                className="flex gap-3 rounded-xl border border-slate-100 p-4 transition hover:border-teal-200 hover:bg-teal-50/30"
              >
                <div className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-navy-50 to-teal-50 text-3xl">
                  {speciesEmoji[adoption.pet.species] || '🐾'}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-navy-900">{adoption.pet.name}</p>
                  <p className="truncate text-[11px] text-slate-500">
                    {adoption.pet.species}
                    {adoption.pet.breed ? ` · ${adoption.pet.breed}` : ''}
                  </p>
                  <p className="mt-1 line-clamp-2 text-[11px] leading-5 text-slate-500">
                    {adoption.title}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Veterinario                                                         */
/* ------------------------------------------------------------------ */

function VetDashboard({ stats, user }) {
  const { counts } = stats;
  const firstName = user?.name?.split(' ')[0] || '';
  const totalSpecies = stats.species.reduce((total, item) => total + item.count, 0);

  return (
    <div className="space-y-5">
      <PageHeader
        title={`${greeting()}, ${firstName} 👋`}
        subtitle={`Tienes ${counts.todayAppointments} cita${counts.todayAppointments === 1 ? '' : 's'} hoy y ${counts.pendingAppointments} pendiente${counts.pendingAppointments === 1 ? '' : 's'}. Este panel muestra solo tu actividad.`}
        actions={
          <>
            <Link to="/calendario">
              <Button variant="secondary">
                <CalendarRange size={16} /> Mi calendario
              </Button>
            </Link>
            <Link to="/mascotas">
              <Button>
                <PawPrint size={16} /> Mis pacientes
              </Button>
            </Link>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Citas de hoy"
          value={counts.todayAppointments}
          hint="Asignadas a tu agenda"
          icon={<CalendarDays size={21} />}
          tone="teal"
        />
        <StatCard
          label="Citas pendientes"
          value={counts.pendingAppointments}
          hint="Próximas por atender"
          icon={<Clock size={21} />}
          tone="amber"
        />
        <StatCard
          label="Mis pacientes"
          value={counts.pets}
          hint="Con historial o citas contigo"
          icon={<PawPrint size={21} />}
          tone="navy"
        />
        <StatCard
          label="En adopción"
          value={counts.availableAdoptions}
          hint="Mascotas que buscan hogar"
          icon={<HeartHandshake size={21} />}
          tone="purple"
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <div className="space-y-5 xl:col-span-2">
          <Card className="overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
              <div>
                <h2 className="text-base font-bold text-navy-900">Mis próximas citas</h2>
                <p className="mt-0.5 text-xs text-slate-500">Solo las citas asignadas a ti.</p>
              </div>
              <Link
                to="/citas"
                className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800"
              >
                Ver agenda <ChevronRight size={14} />
              </Link>
            </div>
            <UpcomingList
              appointments={stats.upcoming}
              emptyTitle="No tienes citas próximas"
              emptyDescription="Cuando recepción te asigne una cita, aparecerá aquí."
              emptyAction={
                <Link to="/citas">
                  <Button variant="secondary">Abrir agenda</Button>
                </Link>
              }
            />
          </Card>

          <Card className="p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-navy-900">Mis citas de los últimos 6 meses</h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Volumen mensual de atenciones asignadas a ti.
                </p>
              </div>
              <Badge tone="teal">
                <TrendingUp size={12} /> Mi actividad
              </Badge>
            </div>
            <div className="mt-5 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={stats.appointmentsByMonth}
                  margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="vetAppointmentsFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#22a3a4" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#22a3a4" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 11, fill: '#94a3b8' }}
                    axisLine={false}
                    tickLine={false}
                    dy={8}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: '#94a3b8' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 12,
                      border: '1px solid #e2e8f0',
                      fontSize: 12,
                      boxShadow: '0 8px 24px rgba(18,40,66,.08)',
                    }}
                    labelStyle={{ fontWeight: 700, color: '#1b3a5c' }}
                    formatter={(value) => [`${value} citas`, 'Total']}
                  />
                  <Area
                    type="monotone"
                    dataKey="total"
                    stroke="#158386"
                    strokeWidth={2.5}
                    fill="url(#vetAppointmentsFill)"
                    dot={{ r: 3, fill: '#158386', strokeWidth: 2, stroke: '#fff' }}
                    activeDot={{ r: 5 }}
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
              <div>
                <h2 className="text-base font-bold text-navy-900">Mis últimas consultas</h2>
                <p className="mt-0.5 text-xs text-slate-500">Registros clínicos que has creado.</p>
              </div>
              <Link
                to="/historial"
                className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800"
              >
                Historial <ChevronRight size={14} />
              </Link>
            </div>
            {stats.recentRecords.length === 0 ? (
              <EmptyState
                icon={<Stethoscope size={24} />}
                title="Sin consultas registradas"
                description="Las atenciones que registres aparecerán aquí."
                action={
                  <Link to="/historial">
                    <Button variant="secondary">Registrar consulta</Button>
                  </Link>
                }
              />
            ) : (
              <div className="divide-y divide-slate-100">
                {stats.recentRecords.map((record) => (
                  <div key={record.id} className="flex items-start gap-3 px-5 py-3.5">
                    <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-navy-50 text-lg">
                      {speciesEmoji[record.pet.species] || '🐾'}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-navy-900">
                        {record.pet.name} · {record.diagnosis}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-slate-500">
                        {record.reason} · {formatDate(record.dateTime)}
                      </p>
                    </div>
                    <span className="shrink-0 text-[10px] font-medium text-slate-400">
                      {relativeDayLabel(record.dateTime)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        <div className="space-y-5">
          <Card className="p-5">
            <div>
              <h2 className="text-base font-bold text-navy-900">Mis pacientes por especie</h2>
              <p className="mt-0.5 text-xs text-slate-500">Distribución de {totalSpecies} pacientes.</p>
            </div>
            {stats.species.length === 0 ? (
              <p className="mt-6 text-center text-xs text-slate-400">
                Aún no tienes pacientes con historial.
              </p>
            ) : (
              <>
                <div className="mt-2 h-44 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={stats.species}
                        dataKey="count"
                        nameKey="species"
                        cx="50%"
                        cy="50%"
                        innerRadius={48}
                        outerRadius={70}
                        paddingAngle={4}
                        strokeWidth={0}
                        isAnimationActive={false}
                      >
                        {stats.species.map((entry) => (
                          <Cell
                            key={entry.species}
                            fill={speciesColors[entry.species] || '#94a3b8'}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }}
                        formatter={(value, name) => [`${value} pacientes`, name]}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-2 space-y-2">
                  {stats.species.map((item) => (
                    <div key={item.species} className="flex items-center gap-2 text-sm">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: speciesColors[item.species] || '#94a3b8' }}
                      />
                      <span className="text-slate-600">
                        {speciesEmoji[item.species]} {item.species}
                      </span>
                      <span className="ml-auto font-semibold text-navy-900">{item.count}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </Card>

          <Card className="overflow-hidden">
            <div className="border-b border-slate-100 px-5 py-4">
              <h2 className="text-base font-bold text-navy-900">Accesos rápidos</h2>
              <p className="mt-0.5 text-xs text-slate-500">Herramientas para tu día a día.</p>
            </div>
            <div className="space-y-2 p-4">
              {[
                { to: '/mensajes', label: 'Mensajes con tutores', icon: MessageCircle },
                { to: '/calendario', label: 'Mi calendario personal', icon: CalendarRange },
                { to: '/historial', label: 'Historial clínico', icon: Stethoscope },
                { to: '/inventario', label: 'Inventario y farmacia', icon: Package },
                { to: '/consejos', label: 'Consejos de cuidado', icon: Lightbulb },
                { to: '/adopciones', label: 'Adopciones', icon: HeartHandshake },
              ].map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="flex items-center gap-3 rounded-xl border border-slate-100 px-3.5 py-2.5 text-sm font-medium text-slate-600 transition hover:border-teal-200 hover:bg-teal-50/40 hover:text-navy-900"
                >
                  <item.icon size={16} className="text-teal-600" />
                  {item.label}
                  <ChevronRight size={14} className="ml-auto text-slate-300" />
                </Link>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Administrador / recepción                                           */
/* ------------------------------------------------------------------ */

function StaffDashboard({ stats, user }) {
  const { counts } = stats;
  const firstName = user?.name?.split(' ')[0] || '';
  const totalSpecies = stats.species.reduce((total, item) => total + item.count, 0);
  const isReception = user?.role === 'RECEPCION';

  return (
    <div className="space-y-5">
      <PageHeader
        title={`${greeting()}, ${firstName} 👋`}
        subtitle={
          isReception
            ? `Agenda de hoy: ${counts.todayAppointments} citas. Hay ${counts.availableAdoptions} mascotas en adopción y ${counts.pendingRequests} solicitudes por revisar.`
            : `Resumen general de SICA: ${counts.pets} mascotas, ${counts.todayAppointments} citas hoy y ${counts.pendingRequests} solicitudes de adopción pendientes.`
        }
        actions={
          <Link to="/citas">
            <Button variant="secondary">
              <CalendarDays size={16} /> Ver agenda
            </Button>
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Mascotas registradas"
          value={counts.pets}
          hint={`${counts.owners} tutores en el sistema`}
          icon={<PawPrint size={21} />}
          tone="navy"
        />
        <StatCard
          label="Citas de hoy"
          value={counts.todayAppointments}
          hint={`${counts.pendingAppointments} próximas pendientes`}
          icon={<CalendarDays size={21} />}
          tone="teal"
        />
        <StatCard
          label="En adopción"
          value={counts.availableAdoptions}
          hint={`${counts.pendingRequests} solicitudes por revisar`}
          icon={<HeartHandshake size={21} />}
          tone="amber"
        />
        <StatCard
          label="Alertas de stock"
          value={counts.lowStock}
          hint={`${counts.inventoryItems} insumos registrados`}
          icon={<AlertTriangle size={21} />}
          tone="red"
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <Card className="p-5 xl:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-navy-900">Citas de los últimos 6 meses</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Volumen mensual de atenciones registradas.
              </p>
            </div>
            <Badge tone="teal">
              <TrendingUp size={12} /> Historial
            </Badge>
          </div>
          <div className="mt-5 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={stats.appointmentsByMonth}
                margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="appointmentsFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#22a3a4" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#22a3a4" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: '#94a3b8' }}
                  axisLine={false}
                  tickLine={false}
                  dy={8}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: '#94a3b8' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: '1px solid #e2e8f0',
                    fontSize: 12,
                    boxShadow: '0 8px 24px rgba(18,40,66,.08)',
                  }}
                  labelStyle={{ fontWeight: 700, color: '#1b3a5c' }}
                  formatter={(value) => [`${value} citas`, 'Total']}
                />
                <Area
                  type="monotone"
                  dataKey="total"
                  stroke="#158386"
                  strokeWidth={2.5}
                  fill="url(#appointmentsFill)"
                  dot={{ r: 3, fill: '#158386', strokeWidth: 2, stroke: '#fff' }}
                  activeDot={{ r: 5 }}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5">
          <div>
            <h2 className="text-base font-bold text-navy-900">Mascotas por especie</h2>
            <p className="mt-0.5 text-xs text-slate-500">Distribución de {totalSpecies} mascotas.</p>
          </div>
          <div className="mt-2 h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.species}
                  dataKey="count"
                  nameKey="species"
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={70}
                  paddingAngle={4}
                  strokeWidth={0}
                  isAnimationActive={false}
                >
                  {stats.species.map((entry) => (
                    <Cell
                      key={entry.species}
                      fill={speciesColors[entry.species] || '#94a3b8'}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }}
                  formatter={(value, name) => [`${value} mascotas`, name]}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 space-y-2">
            {stats.species.map((item) => (
              <div key={item.species} className="flex items-center gap-2 text-sm">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: speciesColors[item.species] || '#94a3b8' }}
                />
                <span className="text-slate-600">
                  {speciesEmoji[item.species]} {item.species}
                </span>
                <span className="ml-auto font-semibold text-navy-900">{item.count}</span>
                <span className="w-10 text-right text-xs text-slate-400">
                  {totalSpecies ? Math.round((item.count / totalSpecies) * 100) : 0}%
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <Card className="overflow-hidden xl:col-span-2">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="text-base font-bold text-navy-900">Próximas citas</h2>
              <p className="mt-0.5 text-xs text-slate-500">Agenda confirmada y pendiente.</p>
            </div>
            <Link
              to="/calendario"
              className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800"
            >
              Calendario <ChevronRight size={14} />
            </Link>
          </div>
          <UpcomingList
            appointments={stats.upcoming}
            emptyTitle="Sin citas próximas"
            emptyDescription="Agenda una nueva cita desde el módulo de citas."
            emptyAction={
              <Link to="/citas?nueva=1">
                <Button>
                  <Plus size={16} /> Nueva cita
                </Button>
              </Link>
            }
          />
        </Card>

        <div className="space-y-5">
          <Card className="overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
              <div>
                <h2 className="text-base font-bold text-navy-900">Stock bajo</h2>
                <p className="mt-0.5 text-xs text-slate-500">Insumos en o bajo el mínimo.</p>
              </div>
              <Link
                to="/inventario"
                className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800"
              >
                Inventario <ChevronRight size={14} />
              </Link>
            </div>
            {stats.lowStockItems.length === 0 ? (
              <EmptyState
                icon={<Package size={24} />}
                title="Todo en orden"
                description="No hay insumos por debajo del stock mínimo."
              />
            ) : (
              <div className="space-y-3 px-5 py-4">
                {stats.lowStockItems.map((item) => {
                  const ratio = Math.min(
                    Math.round((item.stock / Math.max(item.minStock, 1)) * 100),
                    100,
                  );
                  return (
                    <div key={item.id}>
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="truncate font-semibold text-navy-900">{item.name}</span>
                        <span
                          className={
                            item.stock <= 0
                              ? 'shrink-0 font-bold text-red-600'
                              : 'shrink-0 font-semibold text-amber-600'
                          }
                        >
                          {item.stock} / {item.minStock} {item.unit}
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={item.stock <= 0 ? 'h-full bg-red-500' : 'h-full bg-amber-400'}
                          style={{ width: `${Math.max(ratio, 4)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
                <p className="pt-1 text-right text-[11px] text-slate-400">
                  Valor del inventario:{' '}
                  <span className="font-semibold text-navy-800">
                    {formatCurrency(stats.inventoryValue)}
                  </span>
                </p>
              </div>
            )}
          </Card>

          <Card className="overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
              <div>
                <h2 className="text-base font-bold text-navy-900">Solicitudes de adopción</h2>
                <p className="mt-0.5 text-xs text-slate-500">Pendientes de revisión.</p>
              </div>
              <Badge tone="amber">{counts.pendingRequests}</Badge>
            </div>
            {stats.recentRequests.length === 0 ? (
              <EmptyState
                icon={<HeartHandshake size={24} />}
                title="Sin solicitudes pendientes"
                description="Las nuevas solicitudes aparecerán aquí."
              />
            ) : (
              <div className="divide-y divide-slate-100">
                {stats.recentRequests.slice(0, 3).map((request) => (
                  <Link
                    key={request.id}
                    to="/adopciones"
                    className="flex items-center gap-3 px-5 py-3 transition hover:bg-slate-50/70"
                  >
                    <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-teal-50 text-lg">
                      {speciesEmoji[request.adoption.pet.species] || '🐾'}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-navy-900">
                        {request.applicantName}
                      </p>
                      <p className="truncate text-[11px] text-slate-500">
                        Para {request.adoption.pet.name}
                      </p>
                    </div>
                    <ChevronRight size={14} className="shrink-0 text-slate-300" />
                  </Link>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-navy-900">Actividad clínica reciente</h2>
            <p className="mt-0.5 text-xs text-slate-500">Últimas consultas registradas.</p>
          </div>
          <Link
            to="/historial"
            className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800"
          >
            Ver historial <ChevronRight size={14} />
          </Link>
        </div>
        {stats.recentRecords.length === 0 ? (
          <EmptyState
            icon={<Stethoscope size={24} />}
            title="Sin consultas registradas"
            description="Las atenciones aparecerán en esta sección."
          />
        ) : (
          <div className="grid gap-0 divide-y divide-slate-100 md:grid-cols-2 md:divide-y-0 md:divide-x">
            {stats.recentRecords.slice(0, 4).map((record) => (
              <div key={record.id} className="flex items-start gap-3 px-5 py-3.5">
                <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-navy-50 text-lg">
                  {speciesEmoji[record.pet.species] || '🐾'}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-navy-900">
                    {record.pet.name} · {record.diagnosis}
                  </p>
                  <p className="mt-0.5 truncate text-[11px] text-slate-500">
                    {record.reason} · {record.veterinarian?.name || 'Sin veterinario'}
                  </p>
                </div>
                <span className="shrink-0 text-[10px] font-medium text-slate-400">
                  {relativeDayLabel(record.dateTime)}
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

/* ------------------------------------------------------------------ */

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    api
      .get('/dashboard/stats')
      .then(({ data }) => {
        if (alive) setStats(data.data);
      })
      .catch(() => {})
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  if (loading) return <PageLoader />;
  if (!stats) {
    return (
      <Card>
        <EmptyState
          icon={<AlertTriangle size={26} />}
          title="No pudimos cargar el dashboard"
          description="Verifica que la API esté en ejecución y vuelve a intentarlo."
          action={<Button onClick={() => window.location.reload()}>Reintentar</Button>}
        />
      </Card>
    );
  }

  if (user?.role === 'TUTOR') return <TutorDashboard stats={stats} user={user} />;
  if (user?.role === 'VETERINARIO') return <VetDashboard stats={stats} user={user} />;
  return <StaffDashboard stats={stats} user={user} />;
}
