import { describe, expect, it, vi } from 'vitest';
import { PaymentError, ValidationError } from '../../domain/errors.js';
import { CheckoutFacade } from './CheckoutFacade.js';

const items = [{ id: 'c1', productId: 'p1', name: '티셔츠', quantity: 2, linePrice: 30000 }, { id: 'c2', productId: 'p2', name: '책', quantity: 1, linePrice: 30000 }];
const bill = { subtotal: 60000, discount: 6000, shippingFee: 0, total: 54000 };
const user = { uid: 'u1' };
const address = { recipient: '홍길동', phone: '010-1234-5678', line1: '서울' };

const makeFacade = (overrides = {}) => {
  const calls = [];
  const track = (name, impl = async () => undefined) => vi.fn(async (...args) => { calls.push(name); return impl(...args); });
  const deps = {
    validator: { handle: track('validate', async () => true) },
    pricing: { calculate: track('price', async () => bill) },
    payment: { pay: track('pay', async () => ({ method: 'fakepay', transactionId: 'T', paidAt: new Date() })) },
    orders: { createWithStock: track('save', async () => ({ id: 'o1' })) },
    cart: { getItems: () => items, clear: track('clear') },
    ...overrides(track),
  };
  return { facade: new CheckoutFacade(deps), deps, calls };
};

describe('P3 Facade — CheckoutFacade.placeOrder', () => {
  it('validate → price → pay → save → clear 순서로 하위 시스템을 호출한다', async () => {
    const { facade, deps, calls } = makeFacade(() => ({}));
    const order = await facade.placeOrder({ user, couponCode: 'SALE10', address });
    expect(order).toEqual({ id: 'o1' });
    expect(calls).toEqual(['validate', 'price', 'pay', 'save', 'clear']);
    expect(deps.validator.handle).toHaveBeenCalledWith({ user, items, address });
    expect(deps.pricing.calculate).toHaveBeenCalledWith(items, 'SALE10');
    expect(deps.payment.pay).toHaveBeenCalledWith({ amount: 54000, orderName: '티셔츠 외 1건' });
    expect(deps.orders.createWithStock).toHaveBeenCalledWith(expect.objectContaining({ user, items, bill, address }));
  });

  it('결제가 실패하면 주문을 저장하지 않고 장바구니도 비우지 않는다', async () => {
    const { facade, deps, calls } = makeFacade((track) => ({
      payment: { pay: track('pay', async () => { throw new PaymentError('PAYMENT_4002', '한도 초과'); }) },
    }));
    await expect(facade.placeOrder({ user, address })).rejects.toBeInstanceOf(PaymentError);
    expect(deps.orders.createWithStock).not.toHaveBeenCalled();
    expect(deps.cart.clear).not.toHaveBeenCalled();
    expect(calls).toEqual(['validate', 'price', 'pay']);
  });

  it('검증에 실패하면 금액 계산·결제를 시작하지 않는다', async () => {
    const { facade, deps } = makeFacade((track) => ({
      validator: { handle: track('validate', async () => { throw new ValidationError('ADDRESS_REQUIRED', '배송지'); }) },
    }));
    await expect(facade.placeOrder({ user, address: {} })).rejects.toMatchObject({ code: 'ADDRESS_REQUIRED' });
    expect(deps.pricing.calculate).not.toHaveBeenCalled();
    expect(deps.payment.pay).not.toHaveBeenCalled();
  });

  it('저장(트랜잭션)이 실패하면 장바구니를 비우지 않는다', async () => {
    const { facade, deps } = makeFacade((track) => ({
      orders: { createWithStock: track('save', async () => { throw new ValidationError('OUT_OF_STOCK', '재고 부족'); }) },
    }));
    await expect(facade.placeOrder({ user, address })).rejects.toMatchObject({ code: 'OUT_OF_STOCK' });
    expect(deps.cart.clear).not.toHaveBeenCalled();
  });

  it('preview()는 현재 장바구니로 금액만 계산한다', async () => {
    const { facade, deps } = makeFacade(() => ({}));
    await expect(facade.preview('SALE10')).resolves.toEqual(bill);
    expect(deps.payment.pay).not.toHaveBeenCalled();
  });
});
