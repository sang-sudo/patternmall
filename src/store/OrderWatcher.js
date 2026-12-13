import { Subject } from '../patterns/observer/Subject.js';

/**
 * 주문 목록을 실시간으로 지켜본다. 관리자가 상태를 바꾸면 고객 화면이 새로고침 없이 갱신된다.
 * 화면마다 인스턴스를 하나씩 만든다(내 주문 / 전체 주문 / 주문 1건).
 * @pattern Observer @role ConcreteSubject
 */
export class OrderWatcher extends Subject {
  #state = { status: 'idle', orders: [], error: null };

  constructor(orderRepo) {
    super();
    this.orderRepo = orderRepo;
  }

  watchMine(uid) { return this.#watch((ok, fail) => this.orderRepo.watchByUser(uid, ok, fail)); }
  watchAll() { return this.#watch((ok, fail) => this.orderRepo.watchAll(ok, fail)); }
  watchOne(orderId) { return this.#watch((ok, fail) => this.orderRepo.watchById(orderId, ok, fail)); }

  getSnapshot() { return this.#state; }

  #watch(start) {
    this.#set({ status: 'loading', orders: [], error: null });
    return start(
      (orders) => this.#set({ status: 'ready', orders, error: null }),
      (error) => this.#set({ status: 'error', orders: [], error }),
    );
  }

  #set(state) {
    this.#state = state;
    this.notify();
  }
}
