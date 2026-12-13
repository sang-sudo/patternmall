import { OrderWatcher } from '../../store/OrderWatcher.js';

/** 주문 조회(Observer)와 상태 전이(State). UI는 리포지토리 대신 이 서비스를 부른다. */
export class OrderService {
  constructor({ orders }) {
    this.orders = orders;
  }

  createWatcher() { return new OrderWatcher(this.orders); }

  /** action: 'prepare' | 'ship' | 'deliver' | 'cancel' */
  transition(orderId, action) { return this.orders.transition(orderId, action); }
}
