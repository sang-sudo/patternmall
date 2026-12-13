import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { checkout } from '../container.js';
import { useAuth } from '../hooks/useAuth.js';
import { useCart } from '../hooks/useCart.js';
import { messageFor } from '../lib/errorMessages.js';
import { won } from '../lib/format.js';
import s from '../styles/ui.module.css';

const EMPTY_ADDRESS = { recipient: '', phone: '', zipCode: '', line1: '', line2: '', memo: '' };

export default function Checkout() {
  const { user } = useAuth();
  const { items } = useCart(); // CartStore를 구독: 다른 탭에서 바뀌어도 금액이 갱신된다
  const navigate = useNavigate();
  const [address, setAddress] = useState(() => ({ ...EMPTY_ADDRESS, recipient: user?.displayName ?? '' }));
  const [couponInput, setCouponInput] = useState('');
  const [couponCode, setCouponCode] = useState(null);
  const [bill, setBill] = useState(null);
  const [couponError, setCouponError] = useState(null);
  const [error, setError] = useState(null);
  const [placing, setPlacing] = useState(false);

  // P7 Strategy: 쿠폰 코드에 따라 할인 전략이 바뀐다. 장바구니가 바뀌어도 다시 계산.
  useEffect(() => {
    let alive = true;
    checkout.preview(couponCode)
      .then((b) => { if (alive) setBill(b); })
      .catch((e) => {
        if (!alive) return;
        setCouponError(messageFor(e));
        setCouponCode(null);
      });
    return () => { alive = false; };
  }, [items, couponCode]);

  const set = (key) => (e) => setAddress({ ...address, [key]: e.target.value });

  const applyCoupon = (e) => {
    e.preventDefault();
    setCouponError(null);
    setCouponCode(couponInput.trim() || null);
  };

  const placeOrder = async () => {
    setPlacing(true);
    setError(null);
    try {
      // P3 Facade: 검증(Chain) → 금액(Strategy) → 결제(Adapter) → 트랜잭션 저장 → 장바구니 비우기
      const order = await checkout.placeOrder({ user, couponCode, address });
      navigate(`/orders/${order.id}`, { replace: true, state: { justPlaced: true } });
    } catch (e) {
      setError({ code: e.code, text: messageFor(e) });
      setPlacing(false);
    }
  };

  if (!items.length && !placing) {
    return (
      <div className={s.page}>
        <div className={`${s.card} ${s.empty}`}>주문할 상품이 없습니다. <Link to="/"><u>상품 보러 가기</u></Link></div>
      </div>
    );
  }

  return (
    <div className={s.page}>
      <h1 className={s.pageTitle}>주문·결제</h1>
      <div className={s.twoCol}>
        <div className={s.stack} style={{ gap: 24 }}>
          <section className={s.card}>
            <h2 className={s.sectionTitle}>배송지</h2>
            <div className={s.stack}>
              <div className={s.row}>
                <label className={`${s.field} ${s.grow}`}>받는 분 *<input className={s.input} value={address.recipient} onChange={set('recipient')} /></label>
                <label className={`${s.field} ${s.grow}`}>연락처 *<input className={s.input} placeholder="010-1234-5678" value={address.phone} onChange={set('phone')} /></label>
              </div>
              <label className={s.field}>우편번호<input className={s.input} style={{ maxWidth: 160 }} value={address.zipCode} onChange={set('zipCode')} /></label>
              <label className={s.field}>주소 *<input className={s.input} value={address.line1} onChange={set('line1')} /></label>
              <label className={s.field}>상세 주소<input className={s.input} value={address.line2} onChange={set('line2')} /></label>
              <label className={s.field}>배송 메모<input className={s.input} value={address.memo} onChange={set('memo')} /></label>
            </div>
          </section>

          <section className={s.card}>
            <h2 className={s.sectionTitle}>주문 상품 ({items.length})</h2>
            <div className={s.list}>
              {items.map((i) => (
                <div key={i.id} className={s.listRow}>
                  <div className={s.grow}>{i.name} <span className={s.muted}>× {i.quantity}</span></div>
                  <strong>{won(i.linePrice)}</strong>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside className={s.card}>
          <h2 className={s.sectionTitle}>쿠폰</h2>
          <form className={s.row} onSubmit={applyCoupon}>
            <input className={`${s.input} ${s.grow}`} placeholder="WELCOME5000 · SALE10 · FREESHIP" value={couponInput} onChange={(e) => setCouponInput(e.target.value.toUpperCase())} />
            <button className={s.btn}>적용</button>
          </form>
          {couponError && <div className={s.alert} style={{ marginTop: 8 }}>{couponError}</div>}
          {bill?.couponCode && (
            <div className={bill.couponApplied ? s.success : s.notice} style={{ marginTop: 8 }}>
              {bill.couponApplied
                ? `${bill.couponCode} 적용: ${bill.discountLabel}`
                : `${bill.couponCode}은(는) ${won(bill.minAmount)} 이상 주문 시 사용할 수 있습니다.`}
              <button type="button" className={`${s.btn} ${s.sm} ${s.ghost}`} onClick={() => { setCouponCode(null); setCouponInput(''); }}>해제</button>
            </div>
          )}

          <h2 className={s.sectionTitle} style={{ marginTop: 24 }}>결제 금액</h2>
          {bill ? (
            <>
              <div className={s.billLine}><span>상품 금액</span><span>{won(bill.subtotal)}</span></div>
              <div className={s.billLine}><span>할인</span><span className={s.discount}>−{won(bill.discount)}</span></div>
              <div className={s.billLine}><span>배송비</span><span>{won(bill.shippingFee)}</span></div>
              <div className={s.billTotal}><span>최종 결제</span><span data-testid="bill-total">{won(bill.total)}</span></div>
            </>
          ) : <div className={s.muted}>계산 중…</div>}

          {error && <div className={s.alert} style={{ marginTop: 16 }} data-error-code={error.code}>{error.text}</div>}
          <button type="button" className={`${s.btn} ${s.primary} ${s.block}`} style={{ marginTop: 16 }} disabled={placing || !bill} onClick={placeOrder}>
            {placing ? '결제 진행 중…' : `${bill ? won(bill.total) : ''} 결제하기`}
          </button>
          <p className={s.patternNote}>FakePay 모의 결제입니다. 실제 결제는 일어나지 않습니다.</p>
        </aside>
      </div>
    </div>
  );
}
