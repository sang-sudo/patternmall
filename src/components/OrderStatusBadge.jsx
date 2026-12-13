import s from '../styles/ui.module.css';

/** 라벨과 색은 주문의 현재 State 객체가 알고 있다. */
export default function OrderStatusBadge({ order }) {
  return <span className={`${s.status} ${s[`tone-${order.statusTone}`]}`}>{order.statusLabel}</span>;
}
