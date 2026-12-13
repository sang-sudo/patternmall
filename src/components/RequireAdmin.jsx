import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import s from '../styles/ui.module.css';

export default function RequireAdmin({ children }) {
  const { status, user, isAdmin } = useAuth();
  const location = useLocation();
  if (status === 'loading') return <div className={s.spinner}>권한 확인 중…</div>;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (!isAdmin) {
    return (
      <div className={s.page}>
        <div className={s.alert}>관리자만 접근할 수 있습니다. Firestore 콘솔에서 users/{'{uid}'}.role을 admin으로 바꾸거나 seed 스크립트의 --admin 옵션을 사용하세요.</div>
      </div>
    );
  }
  return children ?? <Outlet />;
}
