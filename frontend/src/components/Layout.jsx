import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Boxes,
  Building2,
  CalendarDays,
  ClipboardList,
  DoorOpen,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ROLE_LABEL = { ADMIN: 'Administrador / Gestor' };

export default function Layout() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);

  const links = [
    { to: '/', label: isAdmin ? 'Painel de aprovações' : 'Visão geral', icon: LayoutDashboard },
    { to: '/espacos', label: isAdmin ? 'Espaços e regras' : 'Catálogo de espaços', icon: DoorOpen },
    { to: '/agenda', label: 'Agenda', icon: CalendarDays },
    { to: '/reservas', label: isAdmin ? 'Solicitações' : 'Meus agendamentos', icon: ClipboardList },
    ...(isAdmin ? [{ to: '/relatorios', label: 'Relatórios e ocupação', icon: BarChart3 }] : []),
  ];
  const current = links.find((l) => (l.to === '/' ? pathname === '/' : pathname.startsWith(l.to)));

  return (
    <div className="shell">
      {open && <div className="sidebar-backdrop" onClick={() => setOpen(false)} />}
      <aside className={`sidebar ${open ? 'show' : ''}`}>
        <div className="brand">
          <div className="brand-mark">
            <Boxes size={22} />
          </div>
          <div>
            <b>SGEC</b>
            <small>Gestão de espaços</small>
          </div>
          <button className="mobile-close" onClick={() => setOpen(false)} aria-label="Fechar menu">
            <X />
          </button>
        </div>

        <div className="nav-caption">MENU PRINCIPAL</div>
        <nav>
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink end={to === '/'} key={to} to={to} onClick={() => setOpen(false)}>
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="help-card">
            <Building2 size={19} />
            <b>Espaços compartilhados</b>
            <small>Coworking, salas de reunião e laboratórios.</small>
          </div>
          <button
            className="logout"
            onClick={() => {
              logout();
              navigate('/login');
            }}
          >
            <LogOut size={17} /> Sair da conta
          </button>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setOpen(true)} aria-label="Abrir menu">
            <Menu />
          </button>
          <div className="crumb">
            Plataforma <span>/</span> <b>{current?.label || 'SGEC'}</b>
          </div>
          <div className="topbar-right">
            <div className="profile">
              <div className="avatar">{user?.name?.[0]?.toUpperCase() || 'U'}</div>
              <div>
                <b>{user?.name || 'Usuário'}</b>
                <small>{ROLE_LABEL[user?.role] || 'Solicitante'}</small>
              </div>
            </div>
          </div>
        </header>
        <div className="page">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
