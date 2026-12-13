import { describe, expect, it } from 'vitest';
import { ProductSorter } from './ProductSorter.js';
import { LatestSort, PopularSort, PriceAscSort, PriceDescSort, sortStrategyFor } from './sort/SortStrategy.js';

const products = [
  { id: 'a', name: '가', basePrice: 30000, salesCount: 5, createdAt: new Date('2026-01-01') },
  { id: 'b', name: '나', basePrice: 10000, salesCount: 50, createdAt: new Date('2026-03-01') },
  { id: 'c', name: '다', basePrice: 20000, salesCount: 20, createdAt: new Date('2026-02-01') },
];
const ids = (list) => list.map((p) => p.id);

describe('P7 Strategy — 상품 정렬', () => {
  it.each([
    [new LatestSort(), ['b', 'c', 'a']],
    [new PriceAscSort(), ['b', 'c', 'a']],
    [new PriceDescSort(), ['a', 'c', 'b']],
    [new PopularSort(), ['b', 'c', 'a']],
  ])('%s 전략의 정렬 결과', (strategy, expected) => {
    expect(ids(new ProductSorter(strategy).sort(products))).toEqual(expected);
  });

  it('setStrategy로 런타임에 전략을 교체한다', () => {
    const sorter = new ProductSorter(new PriceAscSort());
    expect(ids(sorter.sort(products))[0]).toBe('b');
    expect(ids(sorter.setStrategy(new PriceDescSort()).sort(products))[0]).toBe('a');
  });

  it('원본 배열을 변경하지 않는다', () => {
    const copy = [...products];
    new ProductSorter(new PriceDescSort()).sort(products);
    expect(products).toEqual(copy);
  });

  it('키로 전략을 찾고, 모르는 키는 최신순으로 대체한다', () => {
    expect(sortStrategyFor('popular')).toBeInstanceOf(PopularSort);
    expect(sortStrategyFor('nope')).toBeInstanceOf(LatestSort);
  });
});
