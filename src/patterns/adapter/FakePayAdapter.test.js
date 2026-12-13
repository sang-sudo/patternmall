import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PaymentError } from '../../domain/errors.js';
import { FakePaySDK } from '../../vendor/fakepay-sdk.js';
import { FakePayAdapter } from './FakePayAdapter.js';
import { PaymentGateway } from './PaymentGateway.js';

describe('P5 Adapter — FakePay 결제', () => {
  it('SDK 성공 콜백을 {method, transactionId, paidAt}으로 resolve한다', async () => {
    const sdk = { requestPayment: vi.fn((_params, cb) => cb({ code: '0000', tid: 'T-1', ts: 1_700_000_000_000 })) };
    const receipt = await new FakePayAdapter(sdk).pay({ amount: 54000, orderName: '티셔츠 외 1건' });
    expect(receipt).toEqual({ method: 'fakepay', transactionId: 'T-1', paidAt: new Date(1_700_000_000_000) });
  });

  it('우리 필드명(amount, orderName)을 SDK 필드명(amt, goods)으로 바꿔 전달한다', async () => {
    const sdk = { requestPayment: vi.fn((_params, cb) => cb({ code: '0000', tid: 'T', ts: 0 })) };
    await new FakePayAdapter(sdk).pay({ amount: 1000, orderName: '책' });
    expect(sdk.requestPayment).toHaveBeenCalledWith({ amt: 1000, goods: '책' }, expect.any(Function));
  });

  it('실패 코드는 PaymentError로 reject한다', async () => {
    const sdk = { requestPayment: (_p, cb) => cb({ code: '4002', msg: 'LIMIT_EXCEEDED' }) };
    const promise = new FakePayAdapter(sdk).pay({ amount: 1, orderName: 'x' });
    await expect(promise).rejects.toBeInstanceOf(PaymentError);
    await expect(promise).rejects.toMatchObject({ code: 'PAYMENT_4002', message: '결제 한도를 초과했습니다.' });
  });

  it('PaymentGateway 타깃 인터페이스를 구현한다', () => {
    expect(new FakePayAdapter({})).toBeInstanceOf(PaymentGateway);
    return expect(new PaymentGateway().pay({})).rejects.toThrow('pay must be implemented');
  });

  describe('실제 FakePaySDK와 연결', () => {
    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());

    it('정상 금액은 승인되고 0원은 거절된다', async () => {
      const adapter = new FakePayAdapter(new FakePaySDK({ latencyMs: 10 }));
      const ok = adapter.pay({ amount: 10000, orderName: '책' });
      const bad = adapter.pay({ amount: 0, orderName: '책' });
      const badResult = expect(bad).rejects.toMatchObject({ code: 'PAYMENT_4001' });
      await vi.advanceTimersByTimeAsync(10);
      await expect(ok).resolves.toMatchObject({ method: 'fakepay', transactionId: expect.stringMatching(/^FP/) });
      await badResult;
    });
  });
});
