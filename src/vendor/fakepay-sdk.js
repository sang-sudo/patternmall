/**
 * 가짜 외부 결제 SDK. 실제 PG SDK처럼 우리 코드와 다른 인터페이스(콜백, 축약 필드명)를 갖는다.
 * 이 파일은 "수정할 수 없는 외부 코드"로 취급한다. 우리 코드는 FakePayAdapter를 통해서만 쓴다.
 *
 *   requestPayment({ amt, goods }, callback)
 *   callback({ code: '0000', tid, ts }) | callback({ code: '4xxx', msg })
 */
export class FakePaySDK {
  constructor({ latencyMs = 700, limit = 5_000_000 } = {}) {
    this.latencyMs = latencyMs;
    this.limit = limit;
  }

  requestPayment(params, callback) {
    setTimeout(() => {
      const { amt, goods } = params ?? {};
      if (!Number.isInteger(amt) || amt <= 0) return callback({ code: '4001', msg: 'INVALID_AMOUNT' });
      if (amt > this.limit) return callback({ code: '4002', msg: 'LIMIT_EXCEEDED' });
      if (!goods) return callback({ code: '4003', msg: 'GOODS_REQUIRED' });
      const ts = Date.now();
      return callback({ code: '0000', tid: `FP${ts}${Math.floor(Math.random() * 1e4).toString().padStart(4, '0')}`, ts });
    }, this.latencyMs);
  }
}
