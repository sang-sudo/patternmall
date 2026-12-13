import { calcShippingFee, sumLinePrice } from '../../domain/constants.js';
import { ValidationError } from '../../domain/errors.js';
import { DISCOUNT_STRATEGIES, NoDiscount } from './discount/DiscountStrategy.js';

/**
 * 쿠폰 코드로 할인 전략을 골라 장바구니 금액을 계산한다.
 * @pattern Strategy @role Context
 */
export class PricingService {
  /** @param couponRepo { findActive(code): Promise<coupon|null> } */
  constructor(couponRepo) {
    this.couponRepo = couponRepo;
    this.strategy = new NoDiscount();
  }

  setStrategy(strategy) { this.strategy = strategy; }

  strategyForCoupon(coupon) {
    const Strategy = coupon && DISCOUNT_STRATEGIES[coupon.type];
    return Strategy ? new Strategy(coupon) : new NoDiscount();
  }

  async calculate(items, couponCode) {
    const code = couponCode?.trim().toUpperCase() || null;
    const coupon = code ? await this.couponRepo.findActive(code) : null;
    if (code && !coupon) throw new ValidationError('INVALID_COUPON', '사용할 수 없는 쿠폰입니다.', { couponCode: code });

    this.setStrategy(this.strategyForCoupon(coupon));
    const subtotal = sumLinePrice(items);
    const result = this.strategy.apply(subtotal, calcShippingFee(subtotal));
    return {
      ...result,
      couponCode: code,
      discountLabel: this.strategy.label,
      couponApplied: Boolean(coupon) && this.strategy.isEligible(subtotal),
      minAmount: coupon?.minAmount ?? 0,
    };
  }
}
