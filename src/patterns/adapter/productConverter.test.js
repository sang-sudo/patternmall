import { Timestamp } from 'firebase/firestore';
import { describe, expect, it } from 'vitest';
import { Order } from '../../domain/Order.js';
import { Electronics } from '../../domain/products/Electronics.js';
import { orderConverter } from './orderConverter.js';
import { couponConverter, productConverter } from './productConverter.js';
import { toDate, toTimestamp } from './timestampConverter.js';

const snapshotOf = (id, data) => ({ id, data: () => data });

describe('P5 Adapter — Firestore 문서 변환', () => {
  const doc = {
    name: '무선 이어폰', category: 'electronics', basePrice: 129000, stock: 7, salesCount: 3,
    imageUrl: '', description: '', optionCodes: ['giftWrap'],
    attributes: { warrantyMonths: 12, brand: 'Patternix' },
    createdAt: Timestamp.fromDate(new Date('2026-11-01T09:30:00Z')),
  };

  it('fromFirestore: 문서를 카테고리 도메인 객체로, Timestamp를 Date로 바꾼다', () => {
    const product = productConverter.fromFirestore(snapshotOf('p1', doc));
    expect(product).toBeInstanceOf(Electronics);
    expect(product.id).toBe('p1');
    expect(product.createdAt).toBeInstanceOf(Date);
    expect(product.warrantyMonths).toBe(12);
  });

  it('Timestamp ↔ Date 왕복 변환이 값을 보존한다', () => {
    const product = productConverter.fromFirestore(snapshotOf('p1', doc));
    const stored = productConverter.toFirestore(product);
    expect(stored.createdAt).toBeInstanceOf(Timestamp);
    expect(stored.createdAt.isEqual(doc.createdAt)).toBe(true);
    expect(stored).not.toHaveProperty('id');
    expect(stored.attributes).toEqual(doc.attributes);
    const again = productConverter.fromFirestore(snapshotOf('p1', stored));
    expect(again.createdAt.getTime()).toBe(product.createdAt.getTime());
  });

  it('주문 문서는 Order(State Context)로 바뀌고 이력 시각도 Date가 된다', () => {
    const at = new Date('2026-11-02T00:00:00Z');
    const order = new Order({ id: 'o1', userId: 'u1', items: [], subtotal: 0, discount: 0, shippingFee: 0, total: 0,
      status: 'PAID', statusHistory: [{ from: null, to: 'PAID', at }], createdAt: at, updatedAt: at,
      payment: { method: 'fakepay', transactionId: 'T', paidAt: at } });
    const stored = orderConverter.toFirestore(order);
    expect(stored.statusHistory[0].at).toBeInstanceOf(Timestamp);
    const restored = orderConverter.fromFirestore(snapshotOf('o1', stored));
    expect(restored).toBeInstanceOf(Order);
    expect(restored.availableActions()).toEqual(['prepare', 'cancel']);
    expect(restored.statusHistory[0].at.getTime()).toBe(at.getTime());
    expect(restored.payment.paidAt.getTime()).toBe(at.getTime());
  });

  it('쿠폰 문서는 code와 Date 만료일을 갖는다', () => {
    const coupon = couponConverter.fromFirestore(snapshotOf('SALE10', { type: 'percent', value: 10, active: true,
      expiresAt: Timestamp.fromDate(new Date('2027-01-01')) }));
    expect(coupon).toMatchObject({ code: 'SALE10', minAmount: 0 });
    expect(coupon.expiresAt).toBeInstanceOf(Date);
  });

  it('toDate/toTimestamp는 빈 값과 숫자도 다룬다', () => {
    expect(toDate(null)).toBeNull();
    expect(toDate(0).getTime()).toBe(0);
    expect(toTimestamp(null)).toBeNull();
    const ts = Timestamp.now();
    expect(toTimestamp(ts)).toBe(ts);
  });
});
