// @vitest-environment jsdom
import { act, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Subject } from '../patterns/observer/Subject.js';
import { useSubject } from './useSubject.js';

class CountStore extends Subject {
  #count = 0;
  inc() { this.#count += 1; this.notify(); }
  getSnapshot() { return this.#count; }
}

const Badge = ({ store, label }) => <span>{label}:{useSubject(store)}</span>;

describe('useSubject — Subject를 여러 컴포넌트가 구독', () => {
  it('notify 한 번에 구독 중인 컴포넌트가 모두 다시 그려진다', () => {
    const store = new CountStore();
    render(<><Badge store={store} label="header" /><Badge store={store} label="cart" /></>);
    expect(screen.getByText('header:0')).toBeTruthy();
    act(() => store.inc());
    expect(screen.getByText('header:1')).toBeTruthy();
    expect(screen.getByText('cart:1')).toBeTruthy();
  });

  it('언마운트되면 구독을 해제한다', () => {
    const store = new CountStore();
    const { unmount } = render(<Badge store={store} label="x" />);
    expect(store.observerCount).toBe(1);
    unmount();
    expect(store.observerCount).toBe(0);
  });
});
