import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Building2, LockKeyhole, Mail, User, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { messageOf } from '../services/api';
import { AuthArt } from './Login';

const digits = (v) => v.replace(/\D/g, '');

export default function Register() {
  const [type, setType] = useState('PF');
  const [form, setForm] = useState({ name: '', email: '', cpf: '', password: '', confirm: '' });
  const [company, setCompany] = useState({ corporate_name: '', trade_name: '', cnpj: '', email: '', phone: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const setC = (key) => (e) => setCompany({ ...company, [key]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    if (type === 'PJ' && digits(company.cnpj).length !== 14) return setError('Informe o CNPJ com 14 dígitos.');
    if (digits(form.cpf).length !== 11) return setError('Informe o CPF com 11 dígitos.');
    if (form.password.length < 8) return setError('A senha deve ter pelo menos 8 caracteres.');
    if (form.password !== form.confirm) return setError('As senhas não conferem.');
    setError('');
    setBusy(true);
    try {
      const payload = {
        person_type: type,
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        cpf_cnpj: digits(form.cpf),
      };
      if (type === 'PJ') payload.company = { ...company };
      await register(payload);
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
        <form className="login-form register-form" onSubmit={submit}>
          <div className="form-icon">
            <UserPlus size={22} />
          </div>
          <span className="eyebrow">CADASTRO DE SOLICITANTE</span>
          <h2>Criar conta</h2>
          <p>Cadastre-se como pessoa física ou jurídica para reservar espaços.</p>

          <div className="segmented type-switch">
            <button type="button" className={type === 'PF' ? 'on' : ''} onClick={() => setType('PF')}>
              <User size={14} /> Pessoa física
            </button>
            <button type="button" className={type === 'PJ' ? 'on' : ''} onClick={() => setType('PJ')}>
              <Building2 size={14} /> Pessoa jurídica
            </button>
          </div>

          {error && <div className="alert error">{error}</div>}

          {type === 'PJ' && (
            <>
              <label htmlFor="c-corp">Razão social *</label>
              <input id="c-corp" required value={company.corporate_name} onChange={setC('corporate_name')} placeholder="Ex.: Tech Solutions LTDA" />
              <div className="form-row">
                <div>
                  <label htmlFor="c-trade">Nome fantasia</label>
                  <input id="c-trade" value={company.trade_name} onChange={setC('trade_name')} />
                </div>
                <div>
                  <label htmlFor="c-cnpj">CNPJ *</label>
                  <input id="c-cnpj" required value={company.cnpj} onChange={setC('cnpj')} placeholder="00.000.000/0000-00" />
                </div>
              </div>
              <div className="form-row">
                <div>
                  <label htmlFor="c-mail">E-mail da empresa</label>
                  <input id="c-mail" type="email" value={company.email} onChange={setC('email')} />
                </div>
                <div>
                  <label htmlFor="c-phone">Telefone</label>
                  <input id="c-phone" value={company.phone} onChange={setC('phone')} placeholder="(48) 99999-9999" />
                </div>
              </div>
            </>
          )}

          <label htmlFor="r-name">{type === 'PJ' ? 'Nome do responsável legal *' : 'Nome completo *'}</label>
          <div className="input-icon">
            <User size={17} />
            <input id="r-name" required value={form.name} onChange={set('name')} placeholder="Seu nome" />
          </div>

          <label htmlFor="r-cpf">{type === 'PJ' ? 'CPF do responsável *' : 'CPF *'}</label>
          <div className="input-icon">
            <User size={17} />
            <input id="r-cpf" required inputMode="numeric" value={form.cpf} onChange={set('cpf')} placeholder="000.000.000-00" />
          </div>

          <label htmlFor="r-email">E-mail de acesso *</label>
          <div className="input-icon">
            <Mail size={17} />
            <input id="r-email" type="email" required value={form.email} onChange={set('email')} placeholder="seu@email.com" />
          </div>

          <div className="form-row">
            <div>
              <label htmlFor="r-pass">Senha *</label>
              <div className="input-icon">
                <LockKeyhole size={17} />
                <input id="r-pass" type="password" required minLength={8} value={form.password} onChange={set('password')} placeholder="Mín. 8 caracteres" />
              </div>
            </div>
            <div>
              <label htmlFor="r-conf">Confirmar senha *</label>
              <div className="input-icon">
                <LockKeyhole size={17} />
                <input id="r-conf" type="password" required value={form.confirm} onChange={set('confirm')} placeholder="Repita a senha" />
              </div>
            </div>
          </div>

          <button className="btn primary full" disabled={busy}>
            {busy ? 'Criando conta...' : 'Criar conta'} <ArrowRight size={17} />
          </button>
          <small className="login-note">
            Já tem conta? <Link to="/login">Entrar</Link>
          </small>
        </form>
      </div>
    </div>
  );
}
