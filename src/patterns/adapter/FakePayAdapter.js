import { PaymentError } from '../../domain/errors.js';
import { PaymentGateway } from './PaymentGateway.js';

const SDK_ERRORS = {
  4001: '결제 금액이 올바르지 않습니다.',
  4002: '결제 한도를 초과했습니다.',
  4003: '상품명이 필요합니다.',
};

/**
 * 콜백 기반 FakePaySDK를 Promise 기반 PaymentGateway로 바꾼다.
 * @pattern Adapter @role Adapter
 */
export class FakePayAdapter extends PaymentGateway {
  /** @param sdk Adaptee — requestPayment({amt, goods}, cb) */
  constructor(sdk) {
    super();
    this.sdk = sdk;
  }

  pay({ amount, orderName }) {
    return new Promise((resolve, reject) => {
      this.sdk.requestPayment({ amt: amount, goods: orderName }, (res) => {
        if (res.code === '0000') {
          resolve({ method: 'fakepay', transactionId: res.tid, paidAt: new Date(res.ts) });
        } else {
          reject(new PaymentError(`PAYMENT_${res.code}`, SDK_ERRORS[res.code] ?? `결제에 실패했습니다. (${res.msg})`));
        }
      });
    });
  }
}
