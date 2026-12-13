import { Order } from '../../domain/Order.js';
import { toDate, toTimestamp } from './timestampConverter.js';

/**
 * orders 문서 ↔ Order(State 패턴 Context).
 * @pattern Adapter @role Adapter
 */
export const orderConverter = {
  toFirestore(order) {
    return {
      userId: order.userId,
      items: order.items,
      subtotal: order.subtotal,
      discount: order.discount,
      shippingFee: order.shippingFee,
      total: order.total,
      couponCode: order.couponCode ?? null,
      shippingAddress: order.shippingAddress,
      payment: order.payment && { ...order.payment, paidAt: toTimestamp(order.payment.paidAt) },
      status: order.status,
      statusHistory: order.statusHistory.map((h) => ({ ...h, at: toTimestamp(h.at) })),
      createdAt: toTimestamp(order.createdAt),
      updatedAt: toTimestamp(order.updatedAt),
    };
  },

  fromFirestore(snapshot, options) {
    const data = snapshot.data(options);
    return new Order({
      ...data,
      id: snapshot.id,
      payment: data.payment && { ...data.payment, paidAt: toDate(data.payment.paidAt) },
      statusHistory: (data.statusHistory ?? []).map((h) => ({ ...h, at: toDate(h.at) })),
      createdAt: toDate(data.createdAt),
      updatedAt: toDate(data.updatedAt),
    });
  },
};
