import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Boxes, LockKeyhole, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { messageOf } from '../services/api';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(messageOf(err));
      setBusy(false);
    }
  }

  return (
    <div className="login-wrap">
      <AuthArt />
      <div className="login-panel">
        <form className="login-form" onSubmit={submit}>
          <div className="form-icon">
            <LockKeyhole size={22} />
          </div>
          <span className="eyebrow">BEM-VINDO DE VOLTA</span>
          <h2>Acesse sua conta</h2>
          <p>Entre com suas credenciais para continuar.</p>
          {error && <div className="alert error">{error}</div>}

          <label htmlFor="email">E-mail</label>
          <div className="input-icon">
            <Mail size={17} />
            <input id="email" type="email" required placeholder="seu@email.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>

          <label htmlFor="password">Senha</label>
          <div className="input-icon">
            <LockKeyhole size={17} />
            <input id="password" type="password" required placeholder="Digite sua senha" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>

          <button className="btn primary full" disabled={busy}>
            {busy ? 'Entrando...' : 'Entrar na plataforma'} <ArrowRight size={17} />
          </button>
          <small className="login-note">
            Ainda não tem conta? <Link to="/cadastro">Cadastre-se</Link>
          </small>
        </form>
      </div>
    </div>
  );
}

export function AuthArt() {
  return (
    <div className="login-art">
      <div className="login-brand">
        <Boxes size={27} />
        <b>SGEC</b>
      </div>
      <div className="art-copy">
        <span className="eyebrow">GESTÃO INTELIGENTE</span>
        <h1>
          Seu espaço.
          <br />
          Suas ideias.
          <br />
          <em>Novas possibilidades.</em>
        </h1>
        <p>Reserve coworking, salas de reunião e laboratórios com agenda em tempo real.</p>
      </div>
      <div className="art-foot">Sistema de Gestão de Espaços Compartilhados</div>
    </div>
  );
}
