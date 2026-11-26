import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  PawPrint,
  UserRound,
} from 'lucide-react';
import api, { parseApiError } from '../lib/api';
import { useAuth } from '../context/AuthContext.jsx';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Modal,
  PageHeader,
  Spinner,
  useToast,
} from '../components/ui.jsx';
import {
  appointmentTypeLabels,
  formatDate,
  formatTime,
  speciesEmoji,
  statusLabels,
  statusTones,
  toDateInput,
} from '../lib/format';

const WEEKDAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

const dayTones = {
  PENDIENTE: 'bg-amber-100 text-amber-800 ring-amber-200',
  CONFIRMADA: 'bg-teal-100 text-teal-800 ring-teal-200',
  ATENDIDA: 'bg-emerald-100 text-emerald-800 ring-emerald-200',
  CANCELADA: 'bg-red-100 text-red-700 ring-red-200',
};

const dotTones = {
  PENDIENTE: 'bg-amber-400',
  CONFIRMADA: 'bg-teal-500',
  ATENDIDA: 'bg-emerald-500',
  CANCELADA: 'bg-red-500',
};

function monthTitle(year, month) {
  const label = new Date(year, month, 1).toLocaleDateString('es-PE', {
    month: 'long',
    year: 'numeric',
  });
  return label.charAt(0).toUpperCase() + label.slice(1);
}

function longDate(date) {
  const label = date.toLocaleDateString('es-PE', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  return label.charAt(0).toUpperCase() + label.slice(1);
}

export default function Calendar() {
  const { user, isTutor, isVet, isStaff } = useAuth();
  const toast = useToast();

  const today = new Date();
  const [cursor, setCursor] = useState({ year: today.getFullYear(), month: today.getMonth() });
  const [selectedKey, setSelectedKey] = useState(toDateInput(today));
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState(null);

  const monthStart = useMemo(
    () => new Date(cursor.year, cursor.month, 1),
    [cursor.year, cursor.month],
  );
  const monthEnd = useMemo(
    () => new Date(cursor.year, cursor.month + 1, 0),
    [cursor.year, cursor.month],
  );

  useEffect(() => {
    const now = new Date();
    if (now.getFullYear() === cursor.year && now.getMonth() === cursor.month) {
      setSelectedKey(toDateInput(now));
    } else {
      setSelectedKey(toDateInput(new Date(cursor.year, cursor.month, 1)));
    }
  }, [cursor.year, cursor.month]);

  const loadMonth = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/appointments', {
        params: { from: toDateInput(monthStart), to: toDateInput(monthEnd) },
      });
      setAppointments(data.data);
    } catch (error) {
      toast.error(parseApiError(error, 'No pudimos cargar el calendario.'));
    } finally {
      setLoading(false);
    }
  }, [monthStart, monthEnd, toast]);

  useEffect(() => {
    loadMonth();
  }, [loadMonth]);

  const byDay = useMemo(() => {
    const map = new Map();
    for (const appointment of appointments) {
      const key = toDateInput(new Date(appointment.dateTime));
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(appointment);
    }
    for (const list of map.values()) {
      list.sort((a, b) => new Date(a.dateTime) - new Date(b.dateTime));
    }
    return map;
  }, [appointments]);

  const cells = useMemo(() => {
    const leading = (monthStart.getDay() + 6) % 7;
    const daysInMonth = monthEnd.getDate();
    const list = [];
    for (let index = leading; index > 0; index -= 1) {
      list.push({ date: new Date(cursor.year, cursor.month, 1 - index), muted: true });
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      list.push({ date: new Date(cursor.year, cursor.month, day), muted: false });
    }
    let trailing = 1;
    while (list.length % 7 !== 0) {
      list.push({ date: new Date(cursor.year, cursor.month + 1, trailing), muted: true });
      trailing += 1;
    }
    return list;
  }, [cursor.year, cursor.month, monthStart, monthEnd]);

  const monthStats = useMemo(() => {
    const result = { total: appointments.length, PENDIENTE: 0, CONFIRMADA: 0, ATENDIDA: 0, CANCELADA: 0 };
    for (const appointment of appointments) {
      if (result[appointment.status] !== undefined) result[appointment.status] += 1;
    }
    return result;
  }, [appointments]);

  const selectedDate = useMemo(() => {
    const [year, month, day] = selectedKey.split('-').map(Number);
    return new Date(year, month - 1, day);
  }, [selectedKey]);

  const selectedAppointments = byDay.get(selectedKey) || [];
  const todayKey = toDateInput(today);

  const goToMonth = (offset) => {
    const next = new Date(cursor.year, cursor.month + offset, 1);
    setCursor({ year: next.getFullYear(), month: next.getMonth() });
  };

  const goToday = () => {
    const now = new Date();
    setCursor({ year: now.getFullYear(), month: now.getMonth() });
    setSelectedKey(toDateInput(now));
  };

  const subtitle = isTutor
    ? 'Consulta las citas de tus mascotas y solicita nuevos horarios.'
    : isVet
      ? 'Este es tu calendario personal: solo verás las citas que tienes asignadas.'
      : 'Vista mensual de la agenda de la clínica, con todas las citas y su estado.';

  return (
    <div className="space-y-5">
      <PageHeader
        title="Calendario"
        subtitle={subtitle}
        actions={
          <Link to="/citas">
            <Button variant="secondary">
              <CalendarDays size={16} /> {isTutor ? 'Solicitar cita' : 'Ver agenda'}
            </Button>
          </Link>
        }
      />

      <Card className="p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => goToMonth(-1)}
              className="rounded-xl border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-50 hover:text-navy-900"
              aria-label="Mes anterior"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              onClick={() => goToMonth(1)}
              className="rounded-xl border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-50 hover:text-navy-900"
              aria-label="Mes siguiente"
            >
              <ChevronRight size={18} />
            </button>
            <div className="ml-1">
              <p className="text-lg font-extrabold text-navy-900">
                {monthTitle(cursor.year, cursor.month)}
              </p>
              <p className="text-[11px] text-slate-400">
                {monthStats.total} cita{monthStats.total === 1 ? '' : 's'} este mes
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {['PENDIENTE', 'CONFIRMADA', 'ATENDIDA', 'CANCELADA'].map((status) => (
              <span
                key={status}
                className="inline-flex items-center gap-1.5 rounded-full bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600 ring-1 ring-inset ring-slate-200"
              >
                <span className={`h-2 w-2 rounded-full ${dotTones[status]}`} />
                {statusLabels[status]} · {monthStats[status]}
              </span>
            ))}
            <Button size="sm" variant="ghost" onClick={goToday}>
              Hoy
            </Button>
          </div>
        </div>
        {isStaff && (
          <p className="mt-3 text-xs text-slate-400">
            {user?.role === 'ADMIN'
              ? 'Como administrador ves la agenda completa de la clínica.'
              : user?.role === 'RECEPCION'
                ? 'Como recepción ves la agenda completa para coordinar horarios.'
                : 'Como veterinario ves únicamente tus citas asignadas.'}
          </p>
        )}
      </Card>

      <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
        <Card className="overflow-hidden">
          {loading ? (
            <div className="flex min-h-[420px] flex-col items-center justify-center gap-3">
              <Spinner size={26} />
              <p className="text-sm text-slate-500">Cargando calendario...</p>
            </div>
          ) : (
            <div>
              <div className="grid grid-cols-7 border-b border-slate-100 bg-slate-50/60">
                {WEEKDAYS.map((day) => (
                  <div
                    key={day}
                    className="px-1 py-2.5 text-center text-[10px] font-bold uppercase tracking-wider text-slate-400"
                  >
                    {day}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7">
                {cells.map((cell, index) => {
                  const key = toDateInput(cell.date);
                  const dayAppointments = cell.muted ? [] : byDay.get(key) || [];
                  const isSelected = key === selectedKey;
                  const isToday = key === todayKey;
                  return (
                    <button
                      type="button"
                      key={`${key}-${index}`}
                      onClick={() => !cell.muted && setSelectedKey(key)}
                      disabled={cell.muted}
                      className={[
                        'relative min-h-[104px] border-b border-r border-slate-100 p-1.5 text-left align-top transition',
                        cell.muted
                          ? 'cursor-default bg-slate-50/40 text-slate-300'
                          : 'hover:bg-teal-50/40',
                        isSelected ? 'bg-teal-50/70 ring-2 ring-inset ring-teal-400' : '',
                      ].join(' ')}
                    >
                      <div className="flex items-center justify-between px-0.5">
                        <span
                          className={[
                            'grid h-6 w-6 place-items-center rounded-full text-[11px] font-bold',
                            cell.muted
                              ? 'text-slate-300'
                              : isToday
                                ? 'bg-navy-900 text-white'
                                : 'text-slate-600',
                          ].join(' ')}
                        >
                          {cell.date.getDate()}
                        </span>
                        {!cell.muted && dayAppointments.length > 0 && (
                          <span className="text-[9px] font-bold text-teal-700">
                            {dayAppointments.length}
                          </span>
                        )}
                      </div>

                      {!cell.muted && (
                        <div className="mt-1 space-y-1">
                          {dayAppointments.slice(0, 2).map((appointment) => (
                            <span
                              key={appointment.id}
                              className={[
                                'block truncate rounded-md px-1.5 py-1 text-[9px] font-semibold ring-1 ring-inset',
                                dayTones[appointment.status] || dayTones.PENDIENTE,
                              ].join(' ')}
                              title={`${formatTime(appointment.dateTime)} · ${appointment.pet.name}`}
                            >
                              {formatTime(appointment.dateTime)} {speciesEmoji[appointment.pet.species]}{' '}
                              {appointment.pet.name}
                            </span>
                          ))}
                          {dayAppointments.length > 2 && (
                            <span className="block px-1 text-[9px] font-semibold text-slate-400">
                              +{dayAppointments.length - 2} más
                            </span>
                          )}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </Card>

        <div className="space-y-4">
          <Card className="overflow-hidden">
            <div className="border-b border-slate-100 px-5 py-4">
              <h2 className="text-sm font-bold text-navy-900">{longDate(selectedDate)}</h2>
              <p className="mt-0.5 text-[11px] text-slate-400">
                {selectedAppointments.length} cita
                {selectedAppointments.length === 1 ? '' : 's'} programada
                {selectedAppointments.length === 1 ? '' : 's'}
              </p>
            </div>
            {selectedAppointments.length === 0 ? (
              <EmptyState
                icon={<CalendarDays size={24} />}
                title="Sin citas este día"
                description={
                  isTutor
                    ? 'Puedes solicitar una cita desde la agenda.'
                    : 'Selecciona otro día para ver la agenda.'
                }
                action={
                  <Link to="/citas">
                    <Button size="sm" variant="secondary">
                      {isTutor ? 'Solicitar cita' : 'Abrir agenda'}
                    </Button>
                  </Link>
                }
              />
            ) : (
              <div className="divide-y divide-slate-100">
                {selectedAppointments.map((appointment) => (
                  <button
                    type="button"
                    key={appointment.id}
                    onClick={() => setDetail(appointment)}
                    className="flex w-full items-start gap-3 px-5 py-3.5 text-left transition hover:bg-slate-50/70"
                  >
                    <div className="flex w-12 shrink-0 flex-col items-center rounded-lg bg-navy-50 py-1.5 text-navy-800">
                      <span className="text-[11px] font-extrabold">
                        {formatTime(appointment.dateTime)}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-navy-900">
                        {speciesEmoji[appointment.pet.species] || '🐾'} {appointment.pet.name}
                      </p>
                      <p className="truncate text-[11px] text-slate-500">{appointment.reason}</p>
                      <p className="mt-1 flex flex-wrap items-center gap-1.5">
                        <Badge tone={statusTones[appointment.status]}>
                          {statusLabels[appointment.status]}
                        </Badge>
                        {appointment.veterinarian && (
                          <span className="inline-flex items-center gap-1 text-[10px] text-slate-400">
                            <UserRound size={10} /> {appointment.veterinarian.name}
                          </span>
                        )}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </Card>

          <Card className="p-5">
            <div className="flex items-center gap-2">
              <PawPrint size={16} className="text-teal-600" />
              <h3 className="text-sm font-bold text-navy-900">
                {isTutor ? 'Tus mascotas en el calendario' : 'Resumen del mes'}
              </h3>
            </div>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              {isTutor
                ? 'Las citas de todas tus mascotas aparecen con su nombre y el veterinario asignado.'
                : isVet
                  ? 'Las citas mostradas pertenecen a tu agenda personal como veterinario.'
                  : 'Haz clic en cualquier día para revisar las citas programadas.'}
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <div className="rounded-xl bg-amber-50 px-3 py-2">
                <p className="text-lg font-extrabold text-amber-700">{monthStats.PENDIENTE}</p>
                <p className="text-[10px] font-semibold text-amber-600">Pendientes</p>
              </div>
              <div className="rounded-xl bg-teal-50 px-3 py-2">
                <p className="text-lg font-extrabold text-teal-700">{monthStats.CONFIRMADA}</p>
                <p className="text-[10px] font-semibold text-teal-600">Confirmadas</p>
              </div>
              <div className="rounded-xl bg-emerald-50 px-3 py-2">
                <p className="text-lg font-extrabold text-emerald-700">{monthStats.ATENDIDA}</p>
                <p className="text-[10px] font-semibold text-emerald-600">Atendidas</p>
              </div>
              <div className="rounded-xl bg-red-50 px-3 py-2">
                <p className="text-lg font-extrabold text-red-600">{monthStats.CANCELADA}</p>
                <p className="text-[10px] font-semibold text-red-500">Canceladas</p>
              </div>
            </div>
          </Card>
        </div>
      </div>

      <Modal
        open={Boolean(detail)}
        onClose={() => setDetail(null)}
        title={detail ? `Cita de ${detail.pet.name}` : 'Detalle de la cita'}
        subtitle={detail ? formatDate(detail.dateTime, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : ''}
        footer={
          <>
            <Button variant="secondary" onClick={() => setDetail(null)}>
              Cerrar
            </Button>
            <Link to="/citas">
              <Button>Ir a la agenda</Button>
            </Link>
          </>
        }
      >
        {detail && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-3">
              <span className="text-3xl">{speciesEmoji[detail.pet.species] || '🐾'}</span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-navy-900">
                  {detail.pet.name} · {detail.pet.species}
                </p>
                <p className="text-[11px] text-slate-500">
                  {detail.pet.breed || 'Sin raza'}
                  {detail.pet.owner ? ` · Tutor: ${detail.pet.owner.fullName}` : ''}
                </p>
              </div>
              <Badge tone={statusTones[detail.status]}>{statusLabels[detail.status]}</Badge>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-100 px-3 py-2.5">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                  Fecha y hora
                </p>
                <p className="mt-0.5 flex items-center gap-1 text-sm font-semibold text-navy-900">
                  <Clock size={13} /> {formatTime(detail.dateTime)}
                </p>
                <p className="text-[11px] text-slate-500">{formatDate(detail.dateTime)}</p>
              </div>
              <div className="rounded-xl border border-slate-100 px-3 py-2.5">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                  Tipo de atención
                </p>
                <p className="mt-0.5 text-sm font-semibold text-navy-900">
                  {appointmentTypeLabels[detail.type]}
                </p>
              </div>
              <div className="rounded-xl border border-slate-100 px-3 py-2.5">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                  Veterinario
                </p>
                <p className="mt-0.5 flex items-center gap-1 text-sm font-semibold text-navy-900">
                  <UserRound size={13} /> {detail.veterinarian?.name || 'Sin asignar'}
                </p>
              </div>
              <div className="rounded-xl border border-slate-100 px-3 py-2.5">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                  Motivo
                </p>
                <p className="mt-0.5 text-sm font-semibold text-navy-900">{detail.reason}</p>
              </div>
            </div>

            {detail.notes && (
              <div className="rounded-xl bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-800">
                <span className="font-semibold">Notas: </span>
                {detail.notes}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
