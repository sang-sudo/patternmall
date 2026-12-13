import { describe, expect, it } from 'vitest';
import { decorateWithOptions } from './decorateWithOptions.js';
import { Engraving } from './Engraving.js';
import { GiftWrap } from './GiftWrap.js';
import { OptionDecorator } from './OptionDecorator.js';
import { BaseProductItem } from './ProductItem.js';

const product = { name: '무선 이어폰', basePrice: 100000 };
const optionDocs = {
  giftWrap: { label: '선물 포장', price: 3000 },
  engraving: { label: '각인', price: 5000 },
  extendedWarranty: { label: '보증 연장', price: 30000 },
};

describe('P4 Decorator — 상품 옵션', () => {
  it('옵션이 없으면 기본가와 상품명을 그대로 돌려준다', () => {
    const item = decorateWithOptions(product, [], optionDocs);
    expect(item).toBeInstanceOf(BaseProductItem);
    expect(item.getPrice()).toBe(100000);
    expect(item.getDescription()).toBe('무선 이어폰');
  });

  it('선물 포장 + 보증 연장을 감싸면 133,000원, 설명이 누적된다', () => {
    const item = decorateWithOptions(product, ['giftWrap', 'extendedWarranty'], optionDocs);
    expect(item).toBeInstanceOf(OptionDecorator);
    expect(item.getPrice()).toBe(133000);
    expect(item.getDescription()).toBe('무선 이어폰 + 선물 포장 + 보증 연장');
    expect(item.getOptionCodes()).toEqual(['giftWrap', 'extendedWarranty']);
  });

  it('감싸는 순서를 바꿔도 가격은 같다', () => {
    const a = decorateWithOptions(product, ['giftWrap', 'extendedWarranty', 'engraving'], optionDocs);
    const b = decorateWithOptions(product, ['engraving', 'extendedWarranty', 'giftWrap'], optionDocs);
    expect(a.getPrice()).toBe(b.getPrice());
    expect(a.getPrice()).toBe(138000);
  });

  it('각인은 문구를 설명에 덧붙인다', () => {
    const item = decorateWithOptions(product, ['engraving'], optionDocs, '  사랑해  ');
    expect(item).toBeInstanceOf(Engraving);
    expect(item.getDescription()).toBe('무선 이어폰 + 각인("사랑해")');
  });

  it('데코레이터는 직접 조립해도 동일하게 동작한다', () => {
    const item = new GiftWrap(new GiftWrap(new BaseProductItem(product), { code: 'giftWrap', ...optionDocs.giftWrap }),
      { code: 'giftWrap', ...optionDocs.giftWrap });
    expect(item.getPrice()).toBe(106000);
  });

  it('알 수 없는 옵션 코드는 ValidationError', () => {
    expect(() => decorateWithOptions(product, ['laser'], optionDocs)).toThrow(/알 수 없는 옵션/);
  });
});
