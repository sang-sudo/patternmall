import { describe, expect, it } from 'vitest';
import { Order } from '../../domain/Order.js';
import { IllegalTransitionError } from '../../domain/errors.js';
import { CancelledState, DeliveredState, PaidState, ShippedState, statusMeta } from './states/index.js';

const orderIn = (status) => new Order({ id: 'o1', status, items: [{ name: '책', quantity: 1 }] });

describe('P8 State — 주문 상태 전이', () => {
  it('허용 전이 4개: PAID→PREPARING→SHIPPED→DELIVERED, PREPARING→CANCELLED', () => {
    const order = orderIn('PAID');
    expect(order.state).toBeInstanceOf(PaidState);
    order.prepare();
    order.ship();
    expect(order.state).toBeInstanceOf(ShippedState);
    order.deliver();
    expect(order.state).toBeInstanceOf(DeliveredState);
    expect(order.status).toBe('DELIVERED');

    const preparing = orderIn('PREPARING');
    preparing.cancel();
    expect(preparing.state).toBeInstanceOf(CancelledState);
  });

  it('PAID에서도 취소할 수 있다', () => {
    const order = orderIn('PAID');
    order.cancel();
    expect(order.status).toBe('CANCELLED');
  });

  it.each(['SHIPPED', 'DELIVERED', 'CANCELLED'])('%s → cancel()은 IllegalTransitionError', (status) => {
    const order = orderIn(status);
    expect(() => order.cancel()).toThrow(IllegalTransitionError);
    expect(order.status).toBe(status);
  });

  it('건너뛰는 전이(PAID → ship)도 막는다', () => {
    expect(() => orderIn('PAID').ship()).toThrow(IllegalTransitionError);
  });

  it('각 전이는 statusHistory에 from/to/at으로 기록된다', () => {
    const order = orderIn('PAID');
    order.prepare();
    order.ship();
    expect(order.statusHistory.map(({ from, to }) => [from, to])).toEqual([['PAID', 'PREPARING'], ['PREPARING', 'SHIPPED']]);
    expect(order.statusHistory[0].at).toBeInstanceOf(Date);
  });

  it('availableActions()가 버튼 활성 여부를 결정한다', () => {
    expect(orderIn('PAID').availableActions()).toEqual(['prepare', 'cancel']);
    expect(orderIn('SHIPPED').can('cancel')).toBe(false);
    expect(orderIn('DELIVERED').availableActions()).toEqual([]);
  });

  it('perform(action)은 이름으로 전이하고 상태 메타데이터를 제공한다', () => {
    const order = orderIn('PAID');
    order.perform('prepare');
    expect(order.statusLabel).toBe('배송 준비');
    expect(statusMeta('SHIPPED')).toEqual({ code: 'SHIPPED', label: '배송 중', tone: 'info' });
    expect(() => order.perform('teleport')).toThrow(TypeError);
  });

  it('알 수 없는 상태 문자열은 거부한다', () => {
    expect(() => orderIn('LOST')).toThrow(/알 수 없는 주문 상태/);
  });
});
