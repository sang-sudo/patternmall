import { Link } from 'react-router-dom';
import { categoryLabel } from '../domain/constants.js';
import { won } from '../lib/format.js';
import s from '../styles/ui.module.css';

/** product는 Factory Method가 만든 Clothing / Electronics / Book 객체다. */
export default function ProductCard({ product }) {
  return (
    <Link to={`/products/${product.id}`} className={s.productCard}>
      <img className={s.thumb} src={product.imageUrl} alt={product.name} loading="lazy" />
      <div className={s.productBody}>
        <span className={s.catTag}>{categoryLabel(product.category)}</span>
        <span className={s.productName}>{product.name}</span>
        <span className={`${s.muted} ${s.small}`}>{product.getSpecLabel()}</span>
        <div className={s.spread} style={{ marginTop: 'auto' }}>
          <span className={s.price}>{won(product.basePrice)}</span>
          {product.inStock ? <span className={`${s.muted} ${s.small}`}>판매 {product.salesCount}</span> : <span className={s.soldOut}>품절</span>}
        </div>
      </div>
    </Link>
  );
}
