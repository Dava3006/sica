export const speciesEmoji = {
  Perro: '🐶',
  Gato: '🐱',
  Ave: '🐦',
  Pez: '🐟',
  Otro: '🐾',
};

export const speciesColors = {
  Perro: '#2e77b5',
  Gato: '#22a3a4',
  Ave: '#f28c28',
  Pez: '#5dae4e',
  Otro: '#7e4c9d',
};

export const roleLabels = {
  ADMIN: 'Administrador',
  VETERINARIO: 'Veterinario',
  RECEPCION: 'Recepción',
  TUTOR: 'Tutor',
};

export const roleTones = {
  ADMIN: 'navy',
  VETERINARIO: 'teal',
  RECEPCION: 'amber',
  TUTOR: 'purple',
};

export const statusLabels = {
  ACTIVO: 'Activo',
  EN_ADOPCION: 'En adopción',
  ADOPTADO: 'Adoptado',
  FALLECIDO: 'Fallecido',
  PENDIENTE: 'Pendiente',
  CONFIRMADA: 'Confirmada',
  ATENDIDA: 'Atendida',
  CANCELADA: 'Cancelada',
  DISPONIBLE: 'Disponible',
  EN_PROCESO: 'En proceso',
  APROBADA: 'Aprobada',
  RECHAZADA: 'Rechazada',
};

export const statusTones = {
  ACTIVO: 'green',
  EN_ADOPCION: 'teal',
  ADOPTADO: 'navy',
  FALLECIDO: 'slate',
  PENDIENTE: 'amber',
  CONFIRMADA: 'teal',
  ATENDIDA: 'green',
  CANCELADA: 'red',
  DISPONIBLE: 'green',
  EN_PROCESO: 'amber',
  APROBADA: 'green',
  RECHAZADA: 'red',
};

export const appointmentTypeLabels = {
  CONSULTA: 'Consulta',
  VACUNACION: 'Vacunación',
  CIRUGIA: 'Cirugía',
  ESTETICA: 'Estética',
  OTRO: 'Otro',
};

export const categoryLabels = {
  MEDICAMENTO: 'Medicamento',
  INSUMO: 'Insumo',
  ALIMENTO: 'Alimento',
  OTRO: 'Otro',
};

export const categoryTones = {
  MEDICAMENTO: 'teal',
  INSUMO: 'navy',
  ALIMENTO: 'amber',
  OTRO: 'slate',
};

export const movementLabels = {
  ENTRADA: 'Entrada',
  SALIDA: 'Salida',
  AJUSTE: 'Ajuste',
};

const currencyFormatter = new Intl.NumberFormat('es-PE', {
  style: 'currency',
  currency: 'PEN',
  minimumFractionDigits: 2,
});

export function formatCurrency(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '—';
  return currencyFormatter.format(Number(value));
}

export function formatNumber(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '—';
  return new Intl.NumberFormat('es-PE', { maximumFractionDigits: 2 }).format(Number(value));
}

export function formatDate(value, options) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString(
    'es-PE',
    options || { day: '2-digit', month: 'short', year: 'numeric' },
  );
}

export function formatDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return `${formatDate(date, { day: '2-digit', month: 'short', year: 'numeric' })}, ${formatTime(date)}`;
}

export function formatTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' });
}

export function initials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

export function ageFromBirthDate(birthDate) {
  if (!birthDate) return '—';
  const birth = new Date(birthDate);
  if (Number.isNaN(birth.getTime())) return '—';
  const now = new Date();
  let months = (now.getFullYear() - birth.getFullYear()) * 12 + (now.getMonth() - birth.getMonth());
  if (now.getDate() < birth.getDate()) months -= 1;
  if (months < 0) return '—';
  if (months < 12) return `${months} ${months === 1 ? 'mes' : 'meses'}`;
  const years = Math.floor(months / 12);
  return `${years} ${years === 1 ? 'año' : 'años'}`;
}

export function relativeDayLabel(value) {
  if (!value) return '';
  const date = new Date(value);
  const today = new Date();
  const start = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diff = Math.round((start(date) - start(today)) / 86400000);
  if (diff === 0) return 'Hoy';
  if (diff === 1) return 'Mañana';
  if (diff === -1) return 'Ayer';
  return formatDate(date, { weekday: 'short', day: '2-digit', month: 'short' });
}

export function toDateInput(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (number) => String(number).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function toDateTimeInput(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (number) => String(number).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function nowInput(offsetMinutes = 60) {
  const date = new Date(Date.now() + offsetMinutes * 60000);
  date.setSeconds(0, 0);
  const rounded = Math.ceil(date.getMinutes() / 15) * 15;
  date.setMinutes(rounded);
  return toDateTimeInput(date);
}

export function daysUntil(value) {
  if (!value) return null;
  const target = new Date(value);
  if (Number.isNaN(target.getTime())) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  target.setHours(0, 0, 0, 0);
  return Math.round((target - today) / 86400000);
}

export function truncate(text, length = 120) {
  if (!text) return '';
  return text.length > length ? `${text.slice(0, length).trim()}…` : text;
}
