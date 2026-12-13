import { collection, doc, onSnapshot, query, runTransaction, where } from 'firebase/firestore';
import { ValidationError } from '../../domain/errors.js';
import { Order } from '../../domain/Order.js';
import { orderConverter } from '../../patterns/adapter/orderConverter.js';
import { toTimestamp } from '../../patterns/adapter/timestampConverter.js';
import { quantityByProduct } from '../../patterns/chain/handlers/StockHandler.js';
import { FirebaseClient } from '../../patterns/singleton/FirebaseClient.js';

const newestFirst = (orders) => orders.sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
const toOrderItem = ({ productId, name, unitPrice, optionCodes = [], quantity, linePrice, imageUrl = '' }) =>
  ({ productId, name, unitPrice, optionCodes, quantity, linePrice, imageUrl });

export class OrderRepository {
  get db() { return FirebaseClient.getInstance().db; }
  #col() { return collection(this.db, 'orders').withConverter(orderConverter); }
  #productRef(id) { return doc(this.db, 'products', id); }

  /**
   * 한 트랜잭션으로 재고 차감 + 판매량 증가 + 주문 저장 + 장바구니 비우기.
   * 중간에 실패하면 아무것도 바뀌지 않는다.
   */
  async createWithStock({ user, items, bill, address, receipt }) {
    const orderRef = doc(this.#col());
    const needs = [...quantityByProduct(items)];

    return runTransaction(this.db, async (tx) => {
      const snaps = await Promise.all(needs.map(([id]) => tx.get(this.#productRef(id))));
      snaps.forEach((snap, i) => {
        const [, quantity] = needs[i];
        const stock = snap.exists() ? snap.data().stock : 0;
        if (stock < quantity) {
          const name = snap.exists() ? snap.data().name : items.find((it) => it.productId === needs[i][0])?.name;
          throw new ValidationError('OUT_OF_STOCK', `${name}의 재고가 부족합니다. (남은 수량 ${stock}개)`, { productId: needs[i][0], name, stock });
        }
      });

      snaps.forEach((snap, i) => {
        const [, quantity] = needs[i];
        const data = snap.data();
        tx.update(snap.ref, { stock: data.stock - quantity, salesCount: (data.salesCount ?? 0) + quantity });
      });

      const now = new Date();
      const order = new Order({
        id: orderRef.id,
        userId: user.uid,
        items: items.map(toOrderItem),
        subtotal: bill.subtotal,
        discount: bill.discount,
        shippingFee: bill.shippingFee,
        total: bill.total,
        couponCode: bill.couponApplied ? bill.couponCode : null,
        shippingAddress: address,
        payment: receipt,
        status: 'PAID',
        statusHistory: [{ from: null, to: 'PAID', at: now }],
        createdAt: now,
        updatedAt: now,
      });
      tx.set(orderRef, order);
      items.forEach((item) => tx.delete(doc(this.db, 'users', user.uid, 'cart', item.id)));
      return order;
    });
  }

  /**
   * 상태 전이. 허용 여부는 Order(State 패턴)가 판단하고, 취소면 재고를 되돌린다.
   * 서버 쪽에서는 firestore.rules가 같은 전이를 한 번 더 막는다.
   */
  async transition(orderId, action) {
    const ref = doc(this.#col(), orderId);
    return runTransaction(this.db, async (tx) => {
      const snap = await tx.get(ref);
      if (!snap.exists()) throw new ValidationError('ORDER_NOT_FOUND', '주문을 찾을 수 없습니다.');
      const order = snap.data();
      order.perform(action); // 허용되지 않으면 IllegalTransitionError

      const restock = action === 'cancel' ? [...quantityByProduct(order.items)] : [];
      const productSnaps = await Promise.all(restock.map(([id]) => tx.get(this.#productRef(id))));
      productSnaps.forEach((p, i) => {
        if (!p.exists()) return;
        const [, quantity] = restock[i];
        tx.update(p.ref, { stock: p.data().stock + quantity, salesCount: Math.max(0, (p.data().salesCount ?? 0) - quantity) });
      });

      tx.update(doc(this.db, 'orders', orderId), {
        status: order.status,
        statusHistory: order.statusHistory.map((h) => ({ ...h, at: toTimestamp(h.at) })),
        updatedAt: toTimestamp(order.updatedAt),
      });
      return order;
    });
  }

  watchByUser(uid, onChange, onError) {
    return onSnapshot(query(this.#col(), where('userId', '==', uid)),
      (snap) => onChange(newestFirst(snap.docs.map((d) => d.data()))), onError);
  }

  watchAll(onChange, onError) {
    return onSnapshot(this.#col(), (snap) => onChange(newestFirst(snap.docs.map((d) => d.data()))), onError);
  }

  watchById(id, onChange, onError) {
    return onSnapshot(doc(this.#col(), id), (snap) => onChange(snap.exists() ? [snap.data()] : []), onError);
  }
}
