import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { authFacade } from '../container.js';
import { useAuth } from '../hooks/useAuth.js';
import { messageFor } from '../lib/errorMessages.js';
import s from '../styles/ui.module.css';

export default function Signup() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const from = useLocation().state?.from ?? '/';
  const [form, setForm] = useState({ displayName: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState(null);
  const [pending, setPending] = useState(false);

  if (user && !pending) return <Navigate to={from} replace />;

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) { setError('비밀번호가 일치하지 않습니다.'); return; }
    setPending(true);
    setError(null);
    try {
      // P3 Facade: 계정 생성 + 프로필 이름 + users 문서 생성을 한 번에
      await authFacade.signUp({ email: form.email, password: form.password, displayName: form.displayName });
      navigate(from, { replace: true });
    } catch (err) {
      setError(messageFor(err));
      setPending(false);
    }
  };

  return (
    <div className={`${s.narrow} ${s.card}`}>
      <h1 className={s.pageTitle}>회원가입</h1>
      <form className={s.stack} onSubmit={onSubmit}>
        <label className={s.field}>이름
          <input className={s.input} autoComplete="name" value={form.displayName} onChange={set('displayName')} />
        </label>
        <label className={s.field}>이메일
          <input className={s.input} type="email" autoComplete="email" value={form.email} onChange={set('email')} />
        </label>
        <label className={s.field}>비밀번호 (6자 이상)
          <input className={s.input} type="password" autoComplete="new-password" value={form.password} onChange={set('password')} />
        </label>
        <label className={s.field}>비밀번호 확인
          <input className={s.input} type="password" autoComplete="new-password" value={form.confirm} onChange={set('confirm')} />
        </label>
        {error && <div className={s.alert}>{error}</div>}
        <button className={`${s.btn} ${s.primary} ${s.block}`} disabled={pending}>{pending ? '가입 중…' : '가입하기'}</button>
        <p className={`${s.muted} ${s.right}`} style={{ margin: 0 }}>이미 계정이 있으신가요? <Link to="/login" state={{ from }}><u>로그인</u></Link></p>
      </form>
    </div>
  );
}
