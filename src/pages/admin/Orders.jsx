import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import OrderStatusBadge from '../../components/OrderStatusBadge.jsx';
import { orderService } from '../../container.js';
import { useOrders } from '../../hooks/useOrders.js';
import { messageFor } from '../../lib/errorMessages.js';
import { dateTime, won } from '../../lib/format.js';
import { ORDER_ACTIONS } from '../../patterns/state/OrderState.js';
import { ORDER_STATUSES, statusMeta } from '../../patterns/state/states/index.js';
import s from '../../styles/ui.module.css';

export default function AdminOrders() {
  const { status, orders, error } = useOrders('all');
  const [filter, setFilter] = useState('ALL');
  const [pending, setPending] = useState(null);
  const [actionError, setActionError] = useState(null);

  const visible = useMemo(() => (filter === 'ALL' ? orders : orders.filter((o) => o.status === filter)), [orders, filter]);
  const counts = useMemo(() => orders.reduce((m, o) => ({ ...m, [o.status]: (m[o.status] ?? 0) + 1 }), {}), [orders]);

  const perform = async (order, action) => {
    if (action === 'cancel' && !window.confirm(`${order.title} 주문을 취소할까요? 재고가 복원됩니다.`)) return;
    setPending(`${order.id}:${action}`);
    setActionError(null);
    try {
      await orderService.transition(order.id, action);
    } catch (e) {
      setActionError(messageFor(e));
    } finally {
      setPending(null);
    }
  };

  return (
    <div className={s.page}>
      <h1 className={s.pageTitle}>주문 관리</h1>
      <div className={s.chips} style={{ marginBottom: 16 }}>
        {['ALL', ...ORDER_STATUSES].map((code) => (
          <button key={code} type="button" className={`${s.chip} ${filter === code ? s.chipActive : ''}`} onClick={() => setFilter(code)}>
            {code === 'ALL' ? `전체 ${orders.length}` : `${statusMeta(code).label} ${counts[code] ?? 0}`}
          </button>
        ))}
      </div>
      {(error || actionError) && <div className={s.alert} style={{ marginBottom: 16 }}>{error ? messageFor(error) : actionError}</div>}
      {status === 'loading' && <div className={s.spinner}>불러오는 중…</div>}

      <div className={`${s.card} ${s.tableWrap}`} style={{ padding: 0 }}>
        <table className={s.table}>
          <thead>
            <tr><th>주문</th><th>고객 / 배송지</th><th className={s.right}>금액</th><th>상태</th><th>상태 변경</th></tr>
          </thead>
          <tbody>
            {visible.map((order) => (
              <tr key={order.id}>
                <td>
                  <Link to={`/orders/${order.id}`} className={s.strong}>{order.title}</Link>
                  <div className={`${s.muted} ${s.small}`}>{dateTime(order.createdAt)} · {order.id.slice(0, 8)}</div>
                </td>
                <td>
                  {order.shippingAddress?.recipient}
                  <div className={`${s.muted} ${s.small}`}>{order.shippingAddress?.line1}</div>
                </td>
                <td className={s.right}><strong>{won(order.total)}</strong></td>
                <td><span key={order.status} className={s.flash}><OrderStatusBadge order={order} /></span></td>
                <td>
                  {/* P8 State: availableActions()에 없는 전이는 버튼을 비활성화한다 */}
                  <div className={`${s.row} ${s.wrap}`} style={{ gap: 6 }}>
                    {ORDER_ACTIONS.map(({ action, label }) => (
                      <button
                        key={action}
                        type="button"
                        className={`${s.btn} ${s.sm} ${action === 'cancel' ? s.dangerBtn : ''}`}
                        disabled={!order.can(action) || pending !== null}
                        onClick={() => perform(order, action)}
                      >
                        {pending === `${order.id}:${action}` ? '…' : label}
                      </button>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
            {status === 'ready' && visible.length === 0 && (
              <tr><td colSpan={5} className={s.empty}>해당하는 주문이 없습니다.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
