import { describe, expect, it, vi } from 'vitest';
import { Subject } from './Subject.js';

class Counter extends Subject {
  value = 0;
  increment() { this.value += 1; this.notify(); }
  getSnapshot() { return this.value; }
}

describe('P6 Observer — Subject', () => {
  it('구독자 3개가 notify 1회에 모두 호출된다', () => {
    const subject = new Counter();
    const observers = [vi.fn(), vi.fn(), vi.fn()];
    observers.forEach((o) => subject.subscribe(o));
    subject.increment();
    observers.forEach((o) => {
      expect(o).toHaveBeenCalledOnce();
      expect(o).toHaveBeenCalledWith(1);
    });
  });

  it('해제한 구독자는 더 이상 호출되지 않는다', () => {
    const subject = new Counter();
    const kept = vi.fn();
    const removed = vi.fn();
    subject.subscribe(kept);
    const unsubscribe = subject.subscribe(removed);
    unsubscribe();
    subject.increment();
    expect(kept).toHaveBeenCalledOnce();
    expect(removed).not.toHaveBeenCalled();
    expect(subject.observerCount).toBe(1);
  });

  it('같은 함수를 두 번 구독해도 한 번만 알린다', () => {
    const subject = new Counter();
    const o = vi.fn();
    subject.subscribe(o);
    subject.subscribe(o);
    subject.increment();
    expect(o).toHaveBeenCalledOnce();
  });

  it('getSnapshot을 구현하지 않으면 notify에서 예외', () => {
    expect(() => new Subject().notify()).toThrow('getSnapshot must be implemented');
  });
});
