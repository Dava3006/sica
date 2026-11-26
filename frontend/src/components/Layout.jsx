import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  CalendarDays,
  CalendarRange,
  ChevronRight,
  Heart,
  HeartHandshake,
  LayoutDashboard,
  Lightbulb,
  LogOut,
  Menu,
  MessageCircle,
  Package,
  PawPrint,
  Smartphone,
  Stethoscope,
  UserRound,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { Avatar, cx } from './ui.jsx';
import api from '../lib/api';
import { roleLabels } from '../lib/format';

const community = [
  { to: '/adopciones', label: 'Adopciones', icon: HeartHandshake },
  { to: '/consejos', label: 'Consejos de cuidado', icon: Lightbulb },
];

const navGroupsByRole = {
  ADMIN: [
    {
      label: 'Principal',
      items: [{ to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true }],
    },
    {
      label: 'Gestión',
      items: [
        { to: '/mascotas', label: 'Mascotas', icon: PawPrint },
        { to: '/tutores', label: 'Tutores', icon: UserRound },
        { to: '/citas', label: 'Citas', icon: CalendarDays },
        { to: '/calendario', label: 'Calendario', icon: CalendarRange },
        { to: '/historial', label: 'Historial clínico', icon: Stethoscope },
      ],
    },
    { label: 'Comunidad', items: community },
    {
      label: 'Operaciones',
      items: [{ to: '/inventario', label: 'Inventario', icon: Package }],
    },
    {
      label: 'Administración',
      items: [{ to: '/usuarios', label: 'Usuarios y roles', icon: Users }],
    },
  ],
  VETERINARIO: [
    {
      label: 'Mi espacio',
      items: [
        { to: '/', label: 'Mi panel', icon: LayoutDashboard, end: true },
        { to: '/mensajes', label: 'Mensajes', icon: MessageCircle },
        { to: '/citas', label: 'Mis citas', icon: CalendarDays },
        { to: '/calendario', label: 'Calendario', icon: CalendarRange },
        { to: '/historial', label: 'Historial clínico', icon: Stethoscope },
      ],
    },
    {
      label: 'Pacientes',
      items: [
        { to: '/mascotas', label: 'Pacientes', icon: PawPrint },
        { to: '/tutores', label: 'Tutores', icon: UserRound },
        { to: '/inventario', label: 'Inventario', icon: Package },
      ],
    },
    { label: 'Comunidad', items: community },
  ],
  RECEPCION: [
    {
      label: 'Principal',
      items: [{ to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true }],
    },
    {
      label: 'Gestión',
      items: [
        { to: '/mascotas', label: 'Mascotas', icon: PawPrint },
        { to: '/tutores', label: 'Tutores', icon: UserRound },
        { to: '/citas', label: 'Citas', icon: CalendarDays },
        { to: '/calendario', label: 'Calendario', icon: CalendarRange },
        { to: '/historial', label: 'Historial clínico', icon: Stethoscope },
      ],
    },
    { label: 'Comunidad', items: community },
    {
      label: 'Operaciones',
      items: [{ to: '/inventario', label: 'Inventario', icon: Package }],
    },
  ],
  TUTOR: [
    {
      label: 'Mi espacio',
      items: [
        { to: '/', label: 'Mi panel', icon: LayoutDashboard, end: true },
        { to: '/mascotas', label: 'Mis mascotas', icon: PawPrint },
        { to: '/mensajes', label: 'Mensajes', icon: MessageCircle },
        { to: '/citas', label: 'Mis citas', icon: CalendarDays },
        { to: '/calendario', label: 'Calendario', icon: CalendarRange },
        { to: '/historial', label: 'Historial de mis mascotas', icon: Stethoscope },
      ],
    },
    { label: 'Comunidad', items: community },
  ],
};

const fallbackGroups = navGroupsByRole.TUTOR;

export default function Layout() {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const location = useLocation();
  const navigate = useNavigate();
  const isMobileApp = Boolean(import.meta.env.VITE_API_URL);

  const navGroups = navGroupsByRole[user?.role] || fallbackGroups;
  const allItems = navGroups.flatMap((group) => group.items);

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!['TUTOR', 'VETERINARIO'].includes(user?.role)) return undefined;
    let alive = true;
    const load = () => {
      api
        .get('/messages/unread')
        .then(({ data }) => {
          if (alive) setUnread(data.data?.total || 0);
        })
        .catch(() => {});
    };
    load();
    const id = setInterval(load, 15000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, [user?.role]);

  const current = allItems.find((item) =>
    item.end ? location.pathname === item.to : location.pathname.startsWith(item.to),
  );

  const rawDateLabel = new Date().toLocaleDateString('es-PE', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const dateLabel = rawDateLabel.charAt(0).toUpperCase() + rawDateLabel.slice(1);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-navy-950/50 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={cx(
          'fixed inset-y-0 left-0 z-40 flex w-72 flex-col bg-gradient-to-b from-navy-950 via-navy-900 to-navy-950 transition-transform duration-300 lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex items-center gap-3 px-5 pb-5 pt-6">
          <div className="relative grid h-11 w-11 place-items-center rounded-2xl bg-teal-500 text-white shadow-lg shadow-teal-950/40">
            <PawPrint size={22} />
            <span className="absolute -right-1 -top-1 grid h-4 w-4 place-items-center rounded-full bg-flame-500 ring-2 ring-navy-950">
              <Heart size={9} fill="currentColor" />
            </span>
          </div>
          <div className="min-w-0">
            <p className="text-xl font-extrabold leading-none tracking-[0.18em] text-white">SICA</p>
            <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-navy-300">
              Cuidados Animales
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="ml-auto rounded-lg p-1.5 text-navy-300 transition hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Cerrar menú"
          >
            <X size={18} />
          </button>
        </div>

        <div className="scrollbar-thin flex-1 overflow-y-auto px-3 pb-4">
          {navGroups
            .map((group) => (
              <div key={group.label} className="mb-5">
                <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-navy-400">
                  {group.label}
                </p>
                <div className="space-y-1">
                  {group.items.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      className={({ isActive }) =>
                        cx(
                          'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition',
                          isActive
                            ? 'bg-white/10 text-white shadow-sm ring-1 ring-white/10'
                            : 'text-navy-200 hover:bg-white/5 hover:text-white',
                        )
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <item.icon
                            size={18}
                            className={cx(
                              'shrink-0 transition',
                              isActive ? 'text-teal-300' : 'text-navy-300 group-hover:text-teal-300',
                            )}
                          />
                          <span className="truncate">{item.label}</span>
                          {item.to === '/mensajes' && unread > 0 ? (
                            <span className="ml-auto grid h-5 min-w-5 shrink-0 place-items-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                              {unread > 9 ? '9+' : unread}
                            </span>
                          ) : (
                            isActive && (
                              <span className="ml-auto h-1.5 w-1.5 shrink-0 rounded-full bg-teal-400" />
                            )
                          )}
                        </>
                      )}
                    </NavLink>
                  ))}
                </div>
              </div>
            ))}
        </div>

        <div className="border-t border-white/10 p-3">
          {!isMobileApp && (
            <a
              href="/SICA-android.apk"
              download="SICA-android.apk"
              className="mb-2 flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-navy-200 transition hover:bg-white/5 hover:text-white"
            >
              <Smartphone size={16} className="text-teal-300" />
              Descargar app Android
            </a>
          )}
          <div className="flex items-center gap-3 rounded-xl bg-white/5 px-3 py-3">
            <Avatar name={user?.name} tone="teal" size="md" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">{user?.name}</p>
              <p className="text-[11px] text-navy-300">{roleLabels[user?.role] || user?.role}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              title="Cerrar sesión"
              className="rounded-lg p-2 text-navy-300 transition hover:bg-white/10 hover:text-white"
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>

      <div className="lg:pl-72">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200/70 bg-white/85 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-navy-900 lg:hidden"
            aria-label="Abrir menú"
          >
            <Menu size={20} />
          </button>

          <div className="hidden items-center gap-2 text-sm text-slate-400 sm:flex">
            <span className="font-semibold text-navy-900">SICA</span>
            <ChevronRight size={14} />
            <span className="font-medium text-slate-500">{current?.label || 'Panel'}</span>
          </div>

          <div className="ml-auto flex items-center gap-3">
            <span className="hidden items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-500 md:inline-flex">
              <CalendarDays size={14} />
              {dateLabel}
            </span>
            <div className="flex items-center gap-2.5">
              <div className="hidden text-right sm:block">
                <p className="max-w-[180px] truncate text-xs font-semibold text-navy-900">
                  {user?.name}
                </p>
                <p className="text-[10px] font-medium text-slate-400">
                  {roleLabels[user?.role] || user?.role}
                </p>
              </div>
              <Avatar name={user?.name} size="sm" tone="navy" />
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
