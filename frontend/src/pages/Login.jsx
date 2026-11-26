import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck,
  ClipboardList,
  Download,
  Eye,
  EyeOff,
  HeartHandshake,
  Lock,
  Mail,
  MapPin,
  Package,
  PawPrint,
  Phone,
  ShieldCheck,
  Smartphone,
  Stethoscope,
  UserPlus,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { Button, Field, FormError, Input, cx } from '../components/ui.jsx';
import { parseApiError } from '../lib/api';

const demoAccounts = [
  { role: 'Administrador', email: 'admin@sica.com', password: 'admin123', tone: 'navy' },
  { role: 'Veterinario', email: 'vet@sica.com', password: 'vet123', tone: 'teal' },
  { role: 'Recepción', email: 'recepcion@sica.com', password: 'recepcion123', tone: 'amber' },
  { role: 'Tutor', email: 'tutor@sica.com', password: 'tutor123', tone: 'purple' },
];

const toneClasses = {
  navy: 'border-navy-100 bg-navy-50/60 hover:border-navy-300',
  teal: 'border-teal-100 bg-teal-50/60 hover:border-teal-300',
  amber: 'border-amber-100 bg-amber-50/60 hover:border-amber-300',
  purple: 'border-purple-100 bg-purple-50/60 hover:border-purple-300',
};

// Solo estos tres roles se pueden crear desde el inicio de sesión.
// El rol ADMIN sigue existiendo, pero únicamente lo asigna un administrador.
const roleOptions = [
  {
    value: 'TUTOR',
    label: 'Tutor',
    description: 'Dueño de mascota',
    icon: HeartHandshake,
    iconBg: 'bg-purple-100 text-purple-700',
    selected: 'border-purple-500 bg-purple-50 ring-2 ring-purple-500/20',
  },
  {
    value: 'VETERINARIO',
    label: 'Veterinario',
    description: 'Personal clínico',
    icon: Stethoscope,
    iconBg: 'bg-teal-100 text-teal-700',
    selected: 'border-teal-500 bg-teal-50 ring-2 ring-teal-500/20',
  },
  {
    value: 'RECEPCION',
    label: 'Recepción',
    description: 'Atención y agenda',
    icon: ClipboardList,
    iconBg: 'bg-amber-100 text-amber-700',
    selected: 'border-amber-500 bg-amber-50 ring-2 ring-amber-500/20',
  },
];

const features = [
  { icon: Stethoscope, title: 'Historial clínico centralizado', text: 'Consultas, tratamientos y vacunas siempre a mano.' },
  { icon: CalendarCheck, title: 'Agenda sin cruces', text: 'Citas organizadas por veterinario, fecha y estado.' },
  { icon: HeartHandshake, title: 'Adopciones con seguimiento', text: 'Publica mascotas y gestiona cada solicitud.' },
  { icon: Package, title: 'Inventario bajo control', text: 'Stock mínimo, vencimientos y movimientos.' },
];

const emptyRegister = {
  name: '',
  email: '',
  phone: '',
  address: '',
  role: 'TUTOR',
  password: '',
  confirmPassword: '',
};

export default function Login() {
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('admin@sica.com');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState(emptyRegister);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isRegister = mode === 'register';
  const isMobileApp = Boolean(import.meta.env.VITE_API_URL);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setShowPassword(false);
  };

  const updateField = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email.trim(), password);
      navigate('/', { replace: true });
    } catch (requestError) {
      setError(parseApiError(requestError, 'No pudimos iniciar sesión. Revisa tus datos.'));
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (event) => {
    event.preventDefault();
    setError('');

    if (form.password !== form.confirmPassword) {
      setError('Las contraseñas no coinciden. Vuelve a escribirlas.');
      return;
    }

    setLoading(true);
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || undefined,
        address: form.role === 'TUTOR' ? form.address.trim() || undefined : undefined,
        role: form.role,
        password: form.password,
      });
      navigate('/', { replace: true });
    } catch (requestError) {
      setError(parseApiError(requestError, 'No pudimos crear tu cuenta. Revisa los datos.'));
    } finally {
      setLoading(false);
    }
  };

  const fillAccount = (account) => {
    setEmail(account.email);
    setPassword(account.password);
    setError('');
  };

  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-[1.05fr_1fr]">
      <div className="flex flex-col justify-center px-5 py-10 sm:px-12 lg:px-16 xl:px-24">
        <div className="mx-auto w-full max-w-md">
          <img src="/logo.png" alt="SICA · Sistema Integrado de Cuidados Animales" className="mb-8 h-16 w-auto" />

          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-teal-700 ring-1 ring-inset ring-teal-200">
            <ShieldCheck size={13} /> Acceso seguro
          </span>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-navy-900">
            {isRegister ? 'Crea tu cuenta' : 'Bienvenido de nuevo'}
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            {isRegister
              ? 'Elige tu perfil y empieza a usar SICA en minutos. El acceso de administrador solo lo asigna el equipo de la clínica.'
              : 'Ingresa para gestionar el cuidado de las mascotas, sus historias clínicas y las adopciones de SICA.'}
          </p>

          <div className="mt-6 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => switchMode('login')}
              className={cx(
                'rounded-lg px-3 py-2 text-sm font-semibold transition',
                !isRegister ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-500 hover:text-navy-900',
              )}
            >
              Iniciar sesión
            </button>
            <button
              type="button"
              onClick={() => switchMode('register')}
              className={cx(
                'inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition',
                isRegister ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-500 hover:text-navy-900',
              )}
            >
              <UserPlus size={15} /> Crear cuenta
            </button>
          </div>

          {isRegister ? (
            <form onSubmit={handleRegister} className="mt-6 space-y-4">
              <Field label="Nombre completo" required>
                <Input
                  value={form.name}
                  onChange={updateField('name')}
                  placeholder="María Pérez"
                  autoComplete="name"
                  minLength={2}
                  maxLength={120}
                  required
                />
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Correo electrónico" required>
                  <div className="relative">
                    <Mail
                      size={16}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <Input
                      type="email"
                      value={form.email}
                      onChange={updateField('email')}
                      placeholder="tu@sica.com"
                      autoComplete="email"
                      className="pl-10"
                      required
                    />
                  </div>
                </Field>

                <Field label="Teléfono" hint="Opcional, pero útil para las citas.">
                  <div className="relative">
                    <Phone
                      size={16}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <Input
                      type="tel"
                      value={form.phone}
                      onChange={updateField('phone')}
                      placeholder="+52 555 123 4567"
                      autoComplete="tel"
                      className="pl-10"
                      maxLength={30}
                    />
                  </div>
                </Field>
              </div>

              <Field label="Tipo de cuenta" required>
                <div className="grid grid-cols-3 gap-2">
                  {roleOptions.map((option) => {
                    const selected = form.role === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setForm((current) => ({ ...current, role: option.value }))}
                        aria-pressed={selected}
                        className={cx(
                          'rounded-xl border p-2.5 text-left transition',
                          selected ? option.selected : 'border-slate-200 bg-white hover:border-slate-300',
                        )}
                      >
                        <span className={cx('grid h-8 w-8 place-items-center rounded-lg', option.iconBg)}>
                          <option.icon size={16} />
                        </span>
                        <span className="mt-2 block text-xs font-bold leading-tight text-navy-900">
                          {option.label}
                        </span>
                        <span className="mt-0.5 block text-[10px] leading-tight text-slate-500">
                          {option.description}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </Field>

              {form.role === 'TUTOR' && (
                <Field label="Dirección" hint="Opcional. La puedes completar después.">
                  <div className="relative">
                    <MapPin
                      size={16}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <Input
                      value={form.address}
                      onChange={updateField('address')}
                      placeholder="Calle, número, ciudad"
                      autoComplete="street-address"
                      className="pl-10"
                      maxLength={200}
                    />
                  </div>
                </Field>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Contraseña" required>
                  <div className="relative">
                    <Lock
                      size={16}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <Input
                      type={showPassword ? 'text' : 'password'}
                      value={form.password}
                      onChange={updateField('password')}
                      placeholder="Mínimo 6 caracteres"
                      autoComplete="new-password"
                      className="pl-10"
                      minLength={6}
                      maxLength={100}
                      required
                    />
                  </div>
                </Field>

                <Field label="Confirmar contraseña" required>
                  <div className="relative">
                    <Lock
                      size={16}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <Input
                      type={showPassword ? 'text' : 'password'}
                      value={form.confirmPassword}
                      onChange={updateField('confirmPassword')}
                      placeholder="Repite tu contraseña"
                      autoComplete="new-password"
                      className="pl-10 pr-11"
                      minLength={6}
                      maxLength={100}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((value) => !value)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                      aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    >
                      {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </Field>
              </div>

              <FormError message={error} />

              <Button type="submit" variant="teal" size="lg" loading={loading} className="w-full">
                Crear mi cuenta
                {!loading && <ArrowRight size={17} />}
              </Button>

              <p className="text-center text-[11px] leading-5 text-slate-400">
                Al crear una cuenta aceptas que la clínica use tus datos para gestionar citas y
                atención. El rol <strong className="font-semibold text-slate-500">Administrador</strong> no
                está disponible en el registro.
              </p>
            </form>
          ) : (
            <>
              <form onSubmit={handleLogin} className="mt-6 space-y-4">
                <Field label="Correo electrónico" required>
                  <div className="relative">
                    <Mail
                      size={16}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <Input
                      type="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="tu@sica.com"
                      autoComplete="email"
                      className="pl-10"
                      required
                    />
                  </div>
                </Field>

                <Field label="Contraseña" required>
                  <div className="relative">
                    <Lock
                      size={16}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <Input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder="••••••••"
                      autoComplete="current-password"
                      className="pl-10 pr-11"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((value) => !value)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                      aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    >
                      {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </Field>

                <FormError message={error} />

                <Button type="submit" size="lg" loading={loading} className="w-full">
                  Iniciar sesión
                  {!loading && <ArrowRight size={17} />}
                </Button>
              </form>

              <div className="mt-8">
                <div className="flex items-center gap-3">
                  <span className="h-px flex-1 bg-slate-200" />
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    Acceso rápido de demostración
                  </span>
                  <span className="h-px flex-1 bg-slate-200" />
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2">
                  {demoAccounts.map((account) => (
                    <button
                      key={account.email}
                      type="button"
                      onClick={() => fillAccount(account)}
                      className={cx(
                        'rounded-xl border px-3 py-2.5 text-left transition',
                        toneClasses[account.tone],
                      )}
                    >
                      <span className="block text-xs font-bold text-navy-900">{account.role}</span>
                      <span className="mt-0.5 block truncate text-[11px] text-slate-500">
                        {account.email}
                      </span>
                    </button>
                  ))}
                </div>
                <p className="mt-3 text-[11px] text-slate-400">
                  Haz clic en un perfil para completar el formulario y luego presiona «Iniciar sesión».
                </p>
              </div>
            </>
          )}

          {!isMobileApp && (
            <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
              <div className="flex items-start gap-3">
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-navy-900 text-white">
                  <Smartphone size={18} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-navy-900">Lleva SICA en tu celular</p>
                  <p className="mt-0.5 text-[11px] leading-5 text-slate-500">
                    Descarga la app para Android y crea tu cuenta desde el teléfono.
                  </p>
                  <a
                    href="/SICA-android.apk"
                    download="SICA-android.apk"
                    className="mt-3 inline-flex items-center gap-2 rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-teal-700"
                  >
                    <Download size={14} /> Descargar APK · 8 MB
                  </a>
                  <p className="mt-2 text-[10px] leading-4 text-slate-400">
                    Android 7.0 o superior. Al instalarla, permite «instalar apps de origen
                    desconocido».
                  </p>
                </div>
              </div>
            </div>
          )}

          <p className="mt-10 text-[11px] text-slate-400">
            © {new Date().getFullYear()} SICA · Sistema Integrado de Cuidados Animales
          </p>
        </div>
      </div>

      <div className="relative hidden overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-teal-950 lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-teal-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-flame-500/15 blur-3xl" />
        <div className="pointer-events-none absolute right-16 top-1/3 h-40 w-40 rounded-full border border-white/10" />

        <div className="relative z-10 px-12 pt-12 xl:px-16">
          <div className="inline-flex items-center gap-3 rounded-2xl bg-white/95 px-4 py-3 shadow-float">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-teal-500 text-white">
              <PawPrint size={20} />
            </div>
            <div>
              <p className="text-lg font-extrabold leading-none tracking-[0.16em] text-navy-900">SICA</p>
              <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                Cuidados Animales
              </p>
            </div>
          </div>
        </div>

        <div className="relative z-10 px-12 xl:px-16">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-teal-300">
            Sistema Integrado de Cuidados Animales
          </p>
          <h2 className="mt-4 max-w-lg text-4xl font-extrabold leading-[1.1] tracking-tight text-white xl:text-[44px]">
            Cuidamos a quienes más quieres.
          </h2>
          <p className="mt-4 max-w-md text-sm leading-6 text-navy-200">
            Un solo lugar para las mascotas, sus tutores, la agenda veterinaria, el historial
            clínico, las adopciones y el inventario de la clínica.
          </p>

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm"
              >
                <feature.icon size={18} className="text-teal-300" />
                <p className="mt-2.5 text-sm font-semibold text-white">{feature.title}</p>
                <p className="mt-1 text-[11px] leading-5 text-navy-300">{feature.text}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between px-12 pb-12 pt-8 xl:px-16">
          <div className="flex -space-x-2 text-3xl">
            {['🐶', '🐱', '🐦', '🐟'].map((emoji) => (
              <span
                key={emoji}
                className="grid h-11 w-11 place-items-center rounded-full border-2 border-navy-900 bg-white/10 backdrop-blur-sm"
              >
                {emoji}
              </span>
            ))}
          </div>
          <div className="text-right">
            <p className="text-2xl font-extrabold text-white">+1.200</p>
            <p className="text-[11px] text-navy-300">mascotas acompañadas</p>
          </div>
        </div>
      </div>
    </div>
  );
}
