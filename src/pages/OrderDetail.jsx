import { useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import OrderStatusBadge from '../components/OrderStatusBadge.jsx';
import { orderService } from '../container.js';
import { useOrders } from '../hooks/useOrders.js';
import { messageFor } from '../lib/errorMessages.js';
import { dateTime, won } from '../lib/format.js';
import { statusMeta } from '../patterns/state/states/index.js';
import s from '../styles/ui.module.css';

export default function OrderDetail() {
  const { id } = useParams();
  const justPlaced = useLocation().state?.justPlaced;
  const { status, orders, error } = useOrders('one', id);
  const [actionError, setActionError] = useState(null);
  const [busy, setBusy] = useState(false);
  const order = orders[0];

  if (status === 'loading' || status === 'idle') return <div className={s.spinner}>불러오는 중…</div>;
  if (error) return <div className={s.page}><div className={s.alert}>{messageFor(error)}</div></div>;
  if (!order) return <div className={s.page}><div className={s.empty}>주문을 찾을 수 없습니다. <Link to="/orders"><u>목록으로</u></Link></div></div>;

  const cancel = async () => {
    if (!window.confirm('주문을 취소할까요? 재고가 복원되고 되돌릴 수 없습니다.')) return;
    setBusy(true);
    setActionError(null);
    try {
      await orderService.transition(order.id, 'cancel');
    } catch (e) {
      setActionError(messageFor(e));
    } finally {
      setBusy(false);
    }
  };

  const { shippingAddress: addr } = order;

  return (
    <div className={s.page}>
      {justPlaced && <div className={s.success} style={{ marginBottom: 16 }}>결제가 완료되었습니다. 주문 상태는 이 화면에서 실시간으로 바뀝니다.</div>}
      <div className={s.spread} style={{ marginBottom: 20 }}>
        <div>
          <h1 className={s.pageTitle} style={{ margin: 0 }}>주문 상세</h1>
          <div className={s.muted}>주문번호 {order.id} · {dateTime(order.createdAt)}</div>
        </div>
        <span key={order.status} className={s.flash}><OrderStatusBadge order={order} /></span>
      </div>

      <div className={s.twoCol}>
        <div className={s.stack} style={{ gap: 24 }}>
          <section className={s.card}>
            <h2 className={s.sectionTitle}>주문 상품</h2>
            <div className={s.list}>
              {order.items.map((item, i) => (
                <div key={`${item.productId}-${i}`} className={s.listRow}>
                  {item.imageUrl ? <img className={s.rowThumb} src={item.imageUrl} alt="" /> : null}
                  <div className={s.grow}>
                    <Link to={`/products/${item.productId}`} className={s.strong}>{item.name}</Link>
                    <div className={`${s.muted} ${s.small}`}>{won(item.unitPrice)} × {item.quantity}</div>
                  </div>
                  <strong>{won(item.linePrice)}</strong>
                </div>
              ))}
            </div>
          </section>
          <section className={s.card}>
            <h2 className={s.sectionTitle}>배송지</h2>
            <div>{addr.recipient} · {addr.phone}</div>
            <div className={s.muted}>{addr.zipCode && `(${addr.zipCode}) `}{addr.line1} {addr.line2}</div>
            {addr.memo && <div className={`${s.muted} ${s.small}`}>메모: {addr.memo}</div>}
          </section>
          <section className={s.card}>
            <h2 className={s.sectionTitle}>상태 이력</h2>
            <ul className={s.timeline}>
              {order.statusHistory.map((h, i) => (
                <li key={i}><span className={s.dot} />{dateTime(h.at)} — {h.from ? `${statusMeta(h.from).label} → ` : ''}<strong>{statusMeta(h.to).label}</strong></li>
              ))}
            </ul>
          </section>
        </div>

        <aside className={s.card}>
          <h2 className={s.sectionTitle}>결제 정보</h2>
          <div className={s.billLine}><span>상품 금액</span><span>{won(order.subtotal)}</span></div>
          <div className={s.billLine}><span>할인{order.couponCode && ` (${order.couponCode})`}</span><span className={s.discount}>−{won(order.discount)}</span></div>
          <div className={s.billLine}><span>배송비</span><span>{won(order.shippingFee)}</span></div>
          <div className={s.billTotal}><span>결제 금액</span><span>{won(order.total)}</span></div>
          <div className={`${s.muted} ${s.small}`} style={{ marginTop: 8 }}>{order.payment?.method} · 거래번호 {order.payment?.transactionId}</div>

          {actionError && <div className={s.alert} style={{ marginTop: 16 }}>{actionError}</div>}
          {/* P8 State: 현재 상태 객체가 취소 가능 여부를 안다. 배송 중부터는 비활성. */}
          <button type="button" className={`${s.btn} ${s.dangerBtn} ${s.block}`} style={{ marginTop: 16 }} disabled={busy || !order.can('cancel')} onClick={cancel}>
            주문 취소
          </button>
          {!order.can('cancel') && !order.state.isFinal && <p className={s.patternNote}>배송이 시작된 주문은 취소할 수 없습니다.</p>}
        </aside>
      </div>
    </div>
  );
}
