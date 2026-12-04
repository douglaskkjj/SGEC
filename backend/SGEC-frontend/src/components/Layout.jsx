import React from 'react';

import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, DoorOpen, CalendarDays, ClipboardList, LogOut, Boxes, Menu, X, Building2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';
export default function Layout() {
 const { user, logout } = useAuth(); const nav = useNavigate(); const [open,setOpen]=useState(false);
 const links=[['/','Visão geral',LayoutDashboard],['/espacos','Espaços',DoorOpen],['/reservas','Reservas',CalendarDays]];
 return <div className="shell"><aside className={`sidebar ${open?'show':''}`}><div className="brand"><div className="brand-mark"><Boxes size={22}/></div><div><b>SGEC</b><small>Gestão de espaços</small></div><button className="mobile-close" onClick={()=>setOpen(false)}><X/></button></div><div className="nav-caption">MENU PRINCIPAL</div><nav>{links.map(([to,label,Icon])=><NavLink end={to==='/'} key={to} to={to} onClick={()=>setOpen(false)}><Icon size={18}/><span>{label}</span></NavLink>)}</nav><div className="sidebar-bottom"><div className="help-card"><Building2 size={19}/><b>Espaços compartilhados</b><small>Organize, reserve e acompanhe.</small></div><button className="logout" onClick={()=>{logout();nav('/login')}}><LogOut size={17}/> Sair da conta</button></div></aside><main className="main"><header className="topbar"><button className="mobile-menu" onClick={()=>setOpen(true)}><Menu/></button><div className="crumb">Plataforma <span>/</span> <b> {location.pathname==='/'?'Visão geral':location.pathname.includes('espacos')?'Espaços':'Reservas'}</b></div><div className="profile"><div className="avatar">{user?.name?.[0]?.toUpperCase()||'U'}</div><div><b>{user?.name||'Usuário'}</b><small>{user?.role==='ADMIN'?'Administrador':'Solicitante'}</small></div></div></header><div className="page"><Outlet/></div></main></div>
}
