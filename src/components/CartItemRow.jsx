import { won } from '../lib/format.js';
import s from '../styles/ui.module.css';

export default function CartItemRow({ item, onQuantity, onRemove, disabled }) {
  return (
    <div className={s.listRow}>
      {item.imageUrl ? <img className={s.rowThumb} src={item.imageUrl} alt="" /> : <div className={s.rowThumb} />}
      <div className={s.grow}>
        <div className={s.strong}>{item.name}</div>
        <div className={`${s.muted} ${s.small}`}>{won(item.unitPrice)} × {item.quantity}</div>
      </div>
      <div className={s.qty}>
        <button type="button" aria-label="수량 줄이기" disabled={disabled || item.quantity <= 1} onClick={() => onQuantity(item.quantity - 1)}>−</button>
        <span>{item.quantity}</span>
        <button type="button" aria-label="수량 늘리기" disabled={disabled || item.quantity >= 99} onClick={() => onQuantity(item.quantity + 1)}>+</button>
      </div>
      <div className={s.strong} style={{ width: 100, textAlign: 'right' }}>{won(item.linePrice)}</div>
      <button type="button" className={`${s.btn} ${s.sm} ${s.ghost}`} disabled={disabled} onClick={onRemove}>삭제</button>
    </div>
  );
}
