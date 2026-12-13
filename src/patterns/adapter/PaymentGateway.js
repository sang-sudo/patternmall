/**
 * 우리 코드가 원하는 결제 인터페이스(Promise 기반).
 *   pay({ amount, orderName }) → Promise<{ method, transactionId, paidAt }>
 * 실제 PG로 바꿀 때는 이 인터페이스를 구현하는 Adapter만 새로 만든다.
 * @pattern Adapter @role Target
 */
export class PaymentGateway {
  // eslint-disable-next-line no-unused-vars
  async pay({ amount, orderName }) { throw new Error('pay must be implemented'); }
}
