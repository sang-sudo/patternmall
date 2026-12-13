import { Link } from 'react-router-dom';
import OrderStatusBadge from '../components/OrderStatusBadge.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useOrders } from '../hooks/useOrders.js';
import { messageFor } from '../lib/errorMessages.js';
import { dateTime, won } from '../lib/format.js';
import s from '../styles/ui.module.css';

export default function Orders() {
  const { user } = useAuth();
  const { status, orders, error } = useOrders('mine', user?.uid); // P6 Observer: 실시간 반영

  return (
    <div className={s.page}>
      <h1 className={s.pageTitle}>내 주문</h1>
      {error && <div className={s.alert}>{messageFor(error)}</div>}
      {status === 'loading' && <div className={s.spinner}>불러오는 중…</div>}
      {status === 'ready' && orders.length === 0 && (
        <div className={`${s.card} ${s.empty}`}>아직 주문 내역이 없습니다. <Link to="/"><u>쇼핑하러 가기</u></Link></div>
      )}
      <div className={s.stack}>
        {orders.map((order) => (
          <Link key={order.id} to={`/orders/${order.id}`} className={s.card}>
            <div className={s.spread}>
              <div>
                <div className={`${s.muted} ${s.small}`}>{dateTime(order.createdAt)} · 주문번호 {order.id.slice(0, 8)}</div>
                <div className={s.strong}>{order.title}</div>
              </div>
              <div className={s.row}>
                <span className={s.strong}>{won(order.total)}</span>
                <span key={order.status} className={s.flash}><OrderStatusBadge order={order} /></span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
