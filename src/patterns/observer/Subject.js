/**
 * 구독자(Observer 함수)를 관리하고 상태가 바뀌면 스냅샷과 함께 알린다.
 * getSnapshot()은 상태가 바뀔 때만 새 참조를 돌려줘야 React useSyncExternalStore와 맞물린다.
 * @pattern Observer @role Subject
 */
export class Subject {
  #observers = new Set();

  subscribe(observer) {
    this.#observers.add(observer);
    return () => this.#observers.delete(observer);
  }

  notify() {
    const snapshot = this.getSnapshot();
    this.#observers.forEach((observer) => observer(snapshot));
  }

  getSnapshot() { throw new Error('getSnapshot must be implemented'); }

  get observerCount() { return this.#observers.size; }
}
