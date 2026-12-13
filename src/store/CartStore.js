import { sumLinePrice } from '../domain/constants.js';
import { Subject } from '../patterns/observer/Subject.js';

const EMPTY = Object.freeze([]);

/**
 * Firestore users/{uid}/cart를 onSnapshot으로 감싼 Subject.
 * 헤더 배지, 장바구니 화면, 결제 금액이 같은 스냅샷을 구독한다.
 * @pattern Observer @role ConcreteSubject
 */
export class CartStore extends Subject {
  #items = EMPTY;
  #ready = false;

  constructor(cartRepo, history) {
    super();
    this.cartRepo = cartRepo;
    this.history = history;
  }

  /** 사용자별 장바구니 구독을 시작한다. @returns 구독 해제 함수 */
  connect(uid) {
    this.history?.reset();
    const unsubscribe = this.cartRepo.forUser(uid).watch(
      (items) => { this.#ready = true; this.#set(items); },
      (error) => console.error('[CartStore]', error),
    );
    return () => {
      unsubscribe();
      this.#ready = false;
      this.history?.reset();
      this.#set(EMPTY);
    };
  }

  getSnapshot() { return this.#items; }
  getItems() { return this.#items; }
  getCount() { return this.#items.reduce((n, i) => n + i.quantity, 0); }
  getSubtotal() { return sumLinePrice(this.#items); }
  get ready() { return this.#ready; }

  /** 주문 완료 후 호출. Firestore 문서는 주문 트랜잭션이 지우고, 여기서는 화면과 되돌리기 기록을 비운다. */
  async clear() {
    this.history?.reset();
    this.#set(EMPTY);
  }

  #set(items) {
    this.#items = items;
    this.notify();
  }
}
