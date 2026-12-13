import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import OptionSelector from '../components/OptionSelector.jsx';
import { catalog } from '../container.js';
import { categoryLabel } from '../domain/constants.js';
import { useAuth } from '../hooks/useAuth.js';
import { useCart } from '../hooks/useCart.js';
import { messageFor } from '../lib/errorMessages.js';
import { won } from '../lib/format.js';
import { decorateWithOptions } from '../patterns/decorator/decorateWithOptions.js';
import s from '../styles/ui.module.css';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { actions, history } = useCart();
  const [product, setProduct] = useState(undefined);
  const [optionDocs, setOptionDocs] = useState({});
  const [selected, setSelected] = useState([]);
  const [engravingText, setEngravingText] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    let alive = true;
    Promise.all([catalog.getProduct(id), catalog.getOptions()])
      .then(([p, opts]) => { if (alive) { setProduct(p); setOptionDocs(opts); } })
      .catch((e) => alive && setMessage({ type: 'error', text: messageFor(e) }));
    return () => { alive = false; };
  }, [id]);

  const options = useMemo(() => (product?.optionCodes ?? [])
    .map((code) => optionDocs[code])
    .filter((o) => o && o.categories.includes(product.category)), [product, optionDocs]);

  // P4 Decorator: 선택한 옵션마다 한 겹씩 감싸 가격·설명을 누적한다.
  const item = useMemo(() => (product ? decorateWithOptions(product, selected, optionDocs, engravingText) : null),
    [product, selected, optionDocs, engravingText]);

  if (product === undefined) return <div className={s.spinner}>{message?.text ?? '불러오는 중…'}</div>;
  if (product === null) return <div className={s.page}><div className={s.empty}>상품을 찾을 수 없습니다. <Link to="/">목록으로</Link></div></div>;

  const addToCart = async () => {
    if (!user) { navigate('/login', { state: { from: `/products/${id}` } }); return; }
    if (selected.includes('engraving') && !engravingText.trim()) { setMessage({ type: 'error', text: '각인 문구를 입력해 주세요.' }); return; }
    try {
      await actions.addItem(product, item, quantity);
      setMessage({ type: 'success', text: '장바구니에 담았습니다.' });
    } catch (e) {
      setMessage({ type: 'error', text: messageFor(e) });
    }
  };

  return (
    <div className={s.page}>
      <div className={s.detail}>
        <img className={s.detailImg} src={product.imageUrl} alt={product.name} />
        <div className={s.stack} style={{ gap: 16 }}>
          <span className={s.catTag}>{categoryLabel(product.category)}</span>
          <h1 className={s.pageTitle} style={{ margin: 0 }}>{product.name}</h1>
          <div className={s.muted}>{product.getSpecLabel()}</div>
          <div className={s.price}>{won(product.basePrice)}</div>
          <p className={s.muted} style={{ margin: 0 }}>{product.description}</p>

          <div>
            <h2 className={s.sectionTitle}>옵션</h2>
            <OptionSelector options={options} selected={selected} onChange={setSelected} engravingText={engravingText} onEngravingChange={setEngravingText} />
          </div>

          <div className={s.summaryBox}>
            <div className={`${s.muted} ${s.small}`}>선택한 구성</div>
            <div className={s.strong} data-testid="decorated-description">{item.getDescription()}</div>
            <div className={s.spread} style={{ marginTop: 12 }}>
              <div className={s.qty}>
                <button type="button" aria-label="수량 줄이기" disabled={quantity <= 1} onClick={() => setQuantity((q) => q - 1)}>−</button>
                <span>{quantity}</span>
                <button type="button" aria-label="수량 늘리기" disabled={quantity >= product.stock} onClick={() => setQuantity((q) => q + 1)}>+</button>
              </div>
              <span className={s.bigPrice} data-testid="decorated-price">{won(item.getPrice() * quantity)}</span>
            </div>
            <div className={`${s.muted} ${s.small} ${s.right}`}>개당 {won(item.getPrice())} · 재고 {product.stock}개</div>
          </div>

          {message && <div className={message.type === 'error' ? s.alert : s.success}>{message.text} {message.type === 'success' && <Link to="/cart"><u>장바구니 보기</u></Link>}</div>}
          <button type="button" className={`${s.btn} ${s.primary} ${s.block}`} disabled={!product.inStock || history.busy} onClick={addToCart}>
            {product.inStock ? '장바구니 담기' : '품절'}
          </button>
        </div>
      </div>
    </div>
  );
}
