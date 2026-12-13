import { describe, expect, it } from 'vitest';
import { FixedAmountDiscount, FreeShippingDiscount, NoDiscount, PercentDiscount } from './discount/DiscountStrategy.js';
import { PricingService } from './PricingService.js';

const coupons = {
  WELCOME5000: { type: 'fixed', value: 5000, minAmount: 0 },
  SALE10: { type: 'percent', value: 10, minAmount: 0 },
  FREESHIP: { type: 'freeShipping', value: 0, minAmount: 0 },
  BIG10: { type: 'percent', value: 10, minAmount: 100000 },
};
const couponRepo = { findActive: async (code) => coupons[code] ?? null };
const items = (subtotal) => [{ linePrice: subtotal }];

describe('P7 Strategy — 쿠폰 할인', () => {
  it('전략별 apply(60,000원, 배송비 0) 결과', () => {
    expect(new NoDiscount().apply(60000, 0).total).toBe(60000);
    expect(new FixedAmountDiscount({ value: 5000 }).apply(60000, 0).total).toBe(55000);
    expect(new PercentDiscount({ value: 10 }).apply(60000, 0).total).toBe(54000);
    expect(new FreeShippingDiscount().apply(30000, 3000)).toMatchObject({ shippingFee: 0, total: 30000 });
  });

  it('PricingService가 쿠폰 type으로 전략을 고른다 (소계 60,000원)', async () => {
    const pricing = new PricingService(couponRepo);
    expect((await pricing.calculate(items(60000), 'WELCOME5000')).total).toBe(55000);
    expect((await pricing.calculate(items(60000), 'sale10')).total).toBe(54000);
    expect(pricing.strategy).toBeInstanceOf(PercentDiscount);
    expect(await pricing.calculate(items(60000), null)).toMatchObject({ discount: 0, shippingFee: 0, total: 60000 });
  });

  it('5만원 미만이면 배송비 3,000원, FREESHIP이면 0원', async () => {
    const pricing = new PricingService(couponRepo);
    expect(await pricing.calculate(items(30000))).toMatchObject({ shippingFee: 3000, total: 33000 });
    expect(await pricing.calculate(items(30000), 'FREESHIP')).toMatchObject({ shippingFee: 0, total: 30000 });
  });

  it('minAmount 미달 쿠폰은 할인 0', async () => {
    const bill = await new PricingService(couponRepo).calculate(items(60000), 'BIG10');
    expect(bill).toMatchObject({ discount: 0, total: 60000, couponApplied: false, minAmount: 100000 });
  });

  it('정액 할인은 소계를 넘지 않는다', () => {
    expect(new FixedAmountDiscount({ value: 5000 }).apply(3000, 3000)).toMatchObject({ discount: 3000, total: 3000 });
  });

  it('없는 쿠폰 코드는 INVALID_COUPON', async () => {
    await expect(new PricingService(couponRepo).calculate(items(60000), 'NOPE')).rejects.toMatchObject({ code: 'INVALID_COUPON' });
  });
});
