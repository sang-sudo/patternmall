/**
 * 주문 한 건에 엮이는 5개 하위 시스템을 placeOrder() 하나로 묶는다.
 *   validator(P10 Chain) → pricing(P7 Strategy) → payment(P5 Adapter) → orders(트랜잭션) → cart(P6 Observer)
 * 하위 시스템은 생성자로 주입받아 테스트에서 mock으로 바꿀 수 있다.
 * @pattern Facade @role Facade
 */
export class CheckoutFacade {
  constructor({ validator, pricing, payment, orders, cart }) {
    Object.assign(this, { validator, pricing, payment, orders, cart });
  }

  /** 결제 화면의 금액 미리보기. 쿠폰이 잘못되면 INVALID_COUPON. */
  preview(couponCode) {
    return this.pricing.calculate(this.cart.getItems(), couponCode);
  }

  async placeOrder({ user, couponCode, address }) {
    const items = this.cart.getItems();
    await this.validator.handle({ user, items, address }); // 실패 시 ValidationError
    const bill = await this.pricing.calculate(items, couponCode); // subtotal, discount, shippingFee, total
    const orderName = items.length > 1 ? `${items[0].name} 외 ${items.length - 1}건` : items[0].name;
    const receipt = await this.payment.pay({ amount: bill.total, orderName }); // 실패 시 PaymentError → 저장 안 함
    const order = await this.orders.createWithStock({ user, items, bill, address, receipt });
    await this.cart.clear();
    return order;
  }
}
