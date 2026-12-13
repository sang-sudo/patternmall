import { NavLink, useNavigate } from 'react-router-dom';
import { authFacade } from '../container.js';
import { useAuth } from '../hooks/useAuth.js';
import { useCart } from '../hooks/useCart.js';
import s from '../styles/ui.module.css';

const linkClass = ({ isActive }) => `${s.navLink} ${isActive ? s.navActive : ''}`;

/** AuthStore·CartStore를 구독하는 Observer: 로그인 이름과 장바구니 배지가 자동으로 갱신된다. */
export default function Header() {
  const { user, isAdmin } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();

  const logout = async () => {
    await authFacade.signOut();
    navigate('/');
  };

  return (
    <header className={s.header}>
      <div className={s.headerInner}>
        <NavLink to="/" className={s.logo}>Pattern<span>Mall</span></NavLink>
        <nav className={s.nav}>
          <NavLink to="/" end className={linkClass}>상품</NavLink>
          {user && (
            <NavLink to="/cart" className={linkClass}>
              장바구니{count > 0 && <span className={s.badge} data-testid="cart-badge">{count}</span>}
            </NavLink>
          )}
          {user && <NavLink to="/orders" className={linkClass}>내 주문</NavLink>}
          {isAdmin && <NavLink to="/admin/orders" className={linkClass}>주문 관리</NavLink>}
          {isAdmin && <NavLink to="/admin/products" className={linkClass}>상품 관리</NavLink>}
        </nav>
        <div className={s.userBox}>
          {user ? (
            <>
              <span><strong>{user.displayName}</strong>님</span>
              {isAdmin && <span className={s.roleTag}>관리자</span>}
              <button type="button" className={`${s.btn} ${s.sm}`} onClick={logout}>로그아웃</button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={`${s.btn} ${s.sm}`}>로그인</NavLink>
              <NavLink to="/signup" className={`${s.btn} ${s.sm} ${s.primary}`}>회원가입</NavLink>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
