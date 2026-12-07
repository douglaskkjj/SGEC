import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Spaces from './pages/Spaces';
import Agenda from './pages/Agenda';
import Bookings from './pages/Bookings';
import Reports from './pages/Reports';

function RequireAuth() {
  const { user } = useAuth();
  return user ? <Layout /> : <Navigate to="/login" replace />;
}

// Libera a tela só quando a condição de perfil é verdadeira.
function Only({ when, children }) {
  return when ? children : <Navigate to="/" replace />;
}

export default function App() {
  const { user, isAdmin } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
      <Route path="/cadastro" element={user ? <Navigate to="/" replace /> : <Register />} />
      <Route element={<RequireAuth />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/espacos" element={<Spaces />} />
        <Route path="/agenda" element={<Agenda />} />
        <Route path="/reservas" element={<Bookings />} />
        <Route
          path="/relatorios"
          element={
            <Only when={isAdmin}>
              <Reports />
            </Only>
          }
        />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
