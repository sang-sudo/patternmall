import { useEffect, useMemo, useState } from 'react';
import ProductCard from '../components/ProductCard.jsx';
import { catalog } from '../container.js';
import { CATEGORIES } from '../domain/constants.js';
import { messageFor } from '../lib/errorMessages.js';
import { ProductSorter } from '../patterns/strategy/ProductSorter.js';
import { SORT_STRATEGIES, sortStrategyFor } from '../patterns/strategy/sort/SortStrategy.js';
import s from '../styles/ui.module.css';

export default function ProductList() {
  const [products, setProducts] = useState(null);
  const [error, setError] = useState(null);
  const [category, setCategory] = useState('all');
  const [keyword, setKeyword] = useState('');
  const [sortKey, setSortKey] = useState('latest');
  const [sorter] = useState(() => new ProductSorter());

  useEffect(() => catalog.watchProducts(setProducts, setError), []);

  const visible = useMemo(() => {
    if (!products) return [];
    const q = keyword.trim().toLowerCase();
    const filtered = products.filter((p) =>
      (category === 'all' || p.category === category) &&
      (!q || p.name.toLowerCase().includes(q) || p.getSpecLabel().toLowerCase().includes(q)));
    return sorter.setStrategy(sortStrategyFor(sortKey)).sort(filtered); // P7 Strategy: 런타임 교체
  }, [products, category, keyword, sortKey, sorter]);

  return (
    <div className={s.page}>
      <h1 className={s.pageTitle}>전체 상품</h1>
      <div className={s.toolbar}>
        <div className={s.chips}>
          {[{ code: 'all', label: '전체' }, ...CATEGORIES].map((c) => (
            <button key={c.code} type="button" className={`${s.chip} ${category === c.code ? s.chipActive : ''}`} onClick={() => setCategory(c.code)}>
              {c.label}
            </button>
          ))}
        </div>
        <input className={`${s.input} ${s.grow}`} style={{ minWidth: 180 }} type="search" placeholder="상품명, 브랜드, 저자 검색" value={keyword} onChange={(e) => setKeyword(e.target.value)} />
        <select className={s.select} value={sortKey} onChange={(e) => setSortKey(e.target.value)} aria-label="정렬">
          {SORT_STRATEGIES.map((st) => <option key={st.key} value={st.key}>{st.label}</option>)}
        </select>
      </div>

      {error && <div className={s.alert}>{messageFor(error)}</div>}
      {!products && !error && <div className={s.spinner}>상품을 불러오는 중…</div>}
      {products && visible.length === 0 && (
        <div className={s.empty}>{products.length ? '조건에 맞는 상품이 없습니다.' : '등록된 상품이 없습니다. npm run seed로 샘플 데이터를 넣어 주세요.'}</div>
      )}
      <div className={s.grid}>
        {visible.map((p) => <ProductCard key={p.id} product={p} />)}
      </div>
    </div>
  );
}
