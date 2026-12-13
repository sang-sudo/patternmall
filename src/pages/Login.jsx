import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { authFacade } from '../container.js';
import { useAuth } from '../hooks/useAuth.js';
import { messageFor } from '../lib/errorMessages.js';
import s from '../styles/ui.module.css';

export default function Login() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const from = useLocation().state?.from ?? '/';
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState(null);
  const [pending, setPending] = useState(false);

  if (user && !pending) return <Navigate to={from} replace />;

  const run = async (task) => {
    setPending(true);
    setError(null);
    try {
      await task();
      navigate(from, { replace: true });
    } catch (e) {
      setError(messageFor(e));
      setPending(false);
    }
  };

  const onSubmit = (e) => {
    e.preventDefault();
    run(() => authFacade.signIn(form));
  };

  return (
    <div className={`${s.narrow} ${s.card}`}>
      <h1 className={s.pageTitle}>로그인</h1>
      <form className={s.stack} onSubmit={onSubmit}>
        <label className={s.field}>이메일
          <input className={s.input} type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </label>
        <label className={s.field}>비밀번호
          <input className={s.input} type="password" autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </label>
        {error && <div className={s.alert}>{error}</div>}
        <button className={`${s.btn} ${s.primary} ${s.block}`} disabled={pending}>{pending ? '로그인 중…' : '로그인'}</button>
        <div className={s.divider}>또는</div>
        <button type="button" className={`${s.btn} ${s.block}`} disabled={pending} onClick={() => run(() => authFacade.signInWithGoogle())}>
          Google 계정으로 로그인
        </button>
        <p className={`${s.muted} ${s.right}`} style={{ margin: 0 }}>계정이 없으신가요? <Link to="/signup" state={{ from }}><u>회원가입</u></Link></p>
      </form>
    </div>
  );
}
