import { createProduct } from '../factory/creatorFor.js';
import { toDate, toTimestamp } from './timestampConverter.js';

/**
 * Firestore withConverter용. 문서 ↔ 도메인 객체(Factory Method 결과)를 잇는다.
 * 컴포넌트는 Firestore 문서 구조를 몰라도 된다.
 * @pattern Adapter @role Adapter
 */
export const productConverter = {
  toFirestore(product) {
    const data = typeof product.toData === 'function' ? product.toData() : { ...product };
    delete data.id;
    return { ...data, createdAt: toTimestamp(data.createdAt ?? new Date()) };
  },

  fromFirestore(snapshot, options) {
    const data = snapshot.data(options);
    return createProduct({ ...data, id: snapshot.id, createdAt: toDate(data.createdAt) ?? new Date() });
  },
};

/** productOptions 문서 → {code, label, price, categories} */
export const optionConverter = {
  toFirestore({ label, price, categories }) { return { label, price, categories }; },
  fromFirestore(snapshot, options) {
    const { label, price, categories = [] } = snapshot.data(options);
    return { code: snapshot.id, label, price, categories };
  },
};

/** coupons 문서 → {code, type, value, minAmount, active, expiresAt: Date} */
export const couponConverter = {
  toFirestore({ type, value, minAmount, active, expiresAt }) {
    return { type, value, minAmount, active, expiresAt: toTimestamp(expiresAt) };
  },
  fromFirestore(snapshot, options) {
    const data = snapshot.data(options);
    return { code: snapshot.id, ...data, minAmount: data.minAmount ?? 0, expiresAt: toDate(data.expiresAt) };
  },
};
