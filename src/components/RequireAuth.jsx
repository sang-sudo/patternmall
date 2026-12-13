import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import s from '../styles/ui.module.css';

/** 로그인한 사용자만 통과. 아니면 /login으로 보내고 돌아올 경로를 기억한다. */
export default function RequireAuth({ children }) {
  const { status, user } = useAuth();
  const location = useLocation();
  if (status === 'loading') return <div className={s.spinner}>로그인 상태 확인 중…</div>;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return children ?? <Outlet />;
}
