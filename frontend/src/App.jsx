import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import { Spinner } from './components/ui.jsx';
import Layout from './components/Layout.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Pets from './pages/Pets.jsx';
import Owners from './pages/Owners.jsx';
import Appointments from './pages/Appointments.jsx';
import Calendar from './pages/Calendar.jsx';
import Clinical from './pages/Clinical.jsx';
import Adoptions from './pages/Adoptions.jsx';
import Messages from './pages/Messages.jsx';
import Tips from './pages/Tips.jsx';
import Inventory from './pages/Inventory.jsx';
import Users from './pages/Users.jsx';

function FullScreenLoader() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#f5f7fb]">
      <div className="relative grid h-16 w-16 place-items-center rounded-2xl bg-navy-900 text-3xl shadow-float">
        🐾
      </div>
      <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
        <Spinner size={18} /> Cargando SICA...
      </div>
    </div>
  );
}

function ProtectedRoute() {
  const { user, booting } = useAuth();
  if (booting) return <FullScreenLoader />;
  if (!user) return <Navigate to="/login" replace />;
  return <Outlet />;
}

function PublicOnlyRoute() {
  const { user, booting } = useAuth();
  if (booting) return <FullScreenLoader />;
  if (user) return <Navigate to="/" replace />;
  return <Login />;
}

function RequireRole({ roles, children }) {
  const { user, booting } = useAuth();
  if (booting) return <FullScreenLoader />;
  if (!user || !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<PublicOnlyRoute />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="mascotas" element={<Pets />} />
          <Route
            path="tutores"
            element={
              <RequireRole roles={['ADMIN', 'VETERINARIO', 'RECEPCION']}>
                <Owners />
              </RequireRole>
            }
          />
          <Route path="citas" element={<Appointments />} />
          <Route
            path="mensajes"
            element={
              <RequireRole roles={['TUTOR', 'VETERINARIO']}>
                <Messages />
              </RequireRole>
            }
          />
          <Route path="calendario" element={<Calendar />} />
          <Route path="historial" element={<Clinical />} />
          <Route path="adopciones" element={<Adoptions />} />
          <Route path="consejos" element={<Tips />} />
          <Route
            path="inventario"
            element={
              <RequireRole roles={['ADMIN', 'VETERINARIO', 'RECEPCION']}>
                <Inventory />
              </RequireRole>
            }
          />
          <Route
            path="usuarios"
            element={
              <RequireRole roles={['ADMIN']}>
                <Users />
              </RequireRole>
            }
          />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
