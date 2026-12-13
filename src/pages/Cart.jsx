import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import CartItemRow from '../components/CartItemRow.jsx';
import { calcShippingFee, FREE_SHIPPING_THRESHOLD } from '../domain/constants.js';
import { useCart } from '../hooks/useCart.js';
import { messageFor } from '../lib/errorMessages.js';
import { won } from '../lib/format.js';
import s from '../styles/ui.module.css';

export default function Cart() {
  const { items, count, subtotal, history, actions } = useCart();
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const shippingFee = calcShippingFee(subtotal);

  // 모든 조작은 Command 객체로 실행되어 되돌릴 수 있다.
  const run = (task) => task().then(() => setError(null)).catch((e) => setError(messageFor(e)));

  return (
    <div className={s.page}>
      <div className={s.spread} style={{ marginBottom: 20 }}>
        <h1 className={s.pageTitle} style={{ margin: 0 }}>장바구니 <span className={s.muted}>({count})</span></h1>
        <div className={s.row}>
          <button type="button" className={`${s.btn} ${s.sm}`} disabled={!history.canUndo} onClick={() => run(() => actions.undo())} title="Ctrl+Z">
            ↶ 실행 취소
          </button>
          <button type="button" className={`${s.btn} ${s.sm}`} disabled={!history.canRedo} onClick={() => run(() => actions.redo())} title="Ctrl+Shift+Z">
            ↷ 다시 실행
          </button>
        </div>
      </div>
      {error && <div className={s.alert} style={{ marginBottom: 16 }}>{error}</div>}

      <div className={s.twoCol}>
        <div className={s.card}>
          {items.length === 0 ? (
            <div className={s.empty}>
              장바구니가 비어 있습니다. {history.canUndo && '방금 한 조작은 실행 취소할 수 있습니다.'}
              <div style={{ marginTop: 12 }}><Link className={s.btn} to="/">쇼핑하러 가기</Link></div>
            </div>
          ) : (
            <div className={s.list}>
              {items.map((item) => (
                <CartItemRow
                  key={item.id}
                  item={item}
                  disabled={history.busy}
                  onQuantity={(q) => run(() => actions.changeQuantity(item, q))}
                  onRemove={() => run(() => actions.remove(item))}
                />
              ))}
            </div>
          )}
        </div>

        <aside className={s.card}>
          <h2 className={s.sectionTitle}>결제 예정 금액</h2>
          <div className={s.billLine}><span>상품 금액</span><span>{won(subtotal)}</span></div>
          <div className={s.billLine}><span>배송비</span><span>{won(shippingFee)}</span></div>
          {shippingFee > 0 && <div className={`${s.muted} ${s.small}`}>{won(FREE_SHIPPING_THRESHOLD - subtotal)} 더 담으면 무료배송</div>}
          <div className={s.billTotal}><span>합계</span><span>{won(subtotal + shippingFee)}</span></div>
          <button type="button" className={`${s.btn} ${s.primary} ${s.block}`} style={{ marginTop: 16 }} disabled={!items.length || history.busy} onClick={() => navigate('/checkout')}>
            주문하기
          </button>
          <p className={s.patternNote}>쿠폰은 다음 단계에서 적용합니다.</p>
        </aside>
      </div>
    </div>
  );
}
