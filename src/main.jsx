import { StrictMode, lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { isFirebaseConfigured } from './lib/firebaseConfig.js';
import './styles/global.css';

// .env가 없으면 Firebase를 초기화하기 전에 안내 화면을 보여준다.
const App = lazy(() => import('./App.jsx'));

function SetupNotice() {
  return (
    <div style={{ maxWidth: 560, margin: '80px auto', padding: 24, background: '#fff', borderRadius: 12, border: '1px solid #e4e6ee' }}>
      <h1 style={{ fontSize: 22 }}>Firebase 설정이 필요합니다</h1>
      <ol style={{ lineHeight: 1.8 }}>
        <li><code>.env.example</code>을 <code>.env</code>로 복사합니다.</li>
        <li>Firebase 콘솔 → 프로젝트 설정 → 내 앱(웹)의 설정값을 채웁니다.</li>
        <li>개발 서버를 다시 시작합니다: <code>npm run dev</code></li>
      </ol>
    </div>
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {isFirebaseConfigured() ? (
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Suspense fallback={null}><App /></Suspense>
      </BrowserRouter>
    ) : <SetupNotice />}
  </StrictMode>,
);
