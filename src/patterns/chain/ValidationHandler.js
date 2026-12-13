/**
 * 주문 전 검증 규칙 하나. 통과하면 다음 핸들러로 넘기고, 실패하면 ValidationError로 체인을 끊는다.
 * @pattern ChainOfResponsibility @role Handler
 */
export class ValidationHandler {
  #next = null;

  /** 다음 핸들러를 연결하고 그 핸들러를 돌려줘 .setNext().setNext()로 이을 수 있게 한다. */
  setNext(handler) {
    this.#next = handler;
    return handler;
  }

  async handle(ctx) {
    await this.check(ctx);
    return this.#next ? this.#next.handle(ctx) : true;
  }

  /** @abstract ctx: { user, items, address } */
  async check() { throw new Error('check must be implemented'); }
}
