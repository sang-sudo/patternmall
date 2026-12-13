const bill = (subtotal, discount, shippingFee) => ({ subtotal, discount, shippingFee, total: subtotal - discount + shippingFee });

/**
 * 소계와 배송비를 받아 최종 청구서(Bill)를 계산하는 할인 알고리즘 인터페이스.
 * @pattern Strategy @role Strategy
 */
export class DiscountStrategy {
  constructor({ minAmount = 0 } = {}) { this.minAmount = minAmount; }
  /** @returns {{subtotal, discount, shippingFee, total}} */
  apply() { throw new Error('apply must be implemented'); }
  isEligible(subtotal) { return subtotal >= this.minAmount; }
}

/** @pattern Strategy @role ConcreteStrategy */
export class NoDiscount extends DiscountStrategy {
  label = '할인 없음';
  apply(subtotal, shippingFee) { return bill(subtotal, 0, shippingFee); }
}

/** @pattern Strategy @role ConcreteStrategy */
export class FixedAmountDiscount extends DiscountStrategy {
  constructor({ value, minAmount }) { super({ minAmount }); this.amount = value; this.label = `${value.toLocaleString('ko-KR')}원 할인`; }
  apply(subtotal, shippingFee) {
    const discount = this.isEligible(subtotal) ? Math.min(this.amount, subtotal) : 0;
    return bill(subtotal, discount, shippingFee);
  }
}

/** @pattern Strategy @role ConcreteStrategy */
export class PercentDiscount extends DiscountStrategy {
  constructor({ value, minAmount }) { super({ minAmount }); this.rate = value / 100; this.label = `${value}% 할인`; }
  apply(subtotal, shippingFee) {
    const discount = this.isEligible(subtotal) ? Math.floor(subtotal * this.rate) : 0;
    return bill(subtotal, discount, shippingFee);
  }
}

/** @pattern Strategy @role ConcreteStrategy */
export class FreeShippingDiscount extends DiscountStrategy {
  label = '무료배송';
  apply(subtotal, shippingFee) {
    return bill(subtotal, 0, this.isEligible(subtotal) ? 0 : shippingFee);
  }
}

/** 쿠폰 문서의 type으로 전략을 고른다. 새 쿠폰 유형은 클래스 하나 + 여기 한 줄. */
export const DISCOUNT_STRATEGIES = { fixed: FixedAmountDiscount, percent: PercentDiscount, freeShipping: FreeShippingDiscount };
