/**
 * 상품 두 개를 비교하는 정렬 알고리즘 인터페이스.
 * @pattern Strategy @role Strategy
 */
export class SortStrategy {
  key = '';
  label = '';
  compare() { throw new Error('compare must be implemented'); }
}

const time = (d) => (d instanceof Date ? d.getTime() : 0);

/** @pattern Strategy @role ConcreteStrategy */
export class LatestSort extends SortStrategy {
  key = 'latest';
  label = '최신순';
  compare(a, b) { return time(b.createdAt) - time(a.createdAt); }
}

/** @pattern Strategy @role ConcreteStrategy */
export class PriceAscSort extends SortStrategy {
  key = 'priceAsc';
  label = '낮은 가격순';
  compare(a, b) { return a.basePrice - b.basePrice; }
}

/** @pattern Strategy @role ConcreteStrategy */
export class PriceDescSort extends SortStrategy {
  key = 'priceDesc';
  label = '높은 가격순';
  compare(a, b) { return b.basePrice - a.basePrice; }
}

/** @pattern Strategy @role ConcreteStrategy */
export class PopularSort extends SortStrategy {
  key = 'popular';
  label = '인기순';
  compare(a, b) { return (b.salesCount ?? 0) - (a.salesCount ?? 0); }
}

/** 드롭다운에 그대로 쓰는 전략 목록. 새 정렬은 클래스 하나 + 여기 한 줄. */
export const SORT_STRATEGIES = [new LatestSort(), new PriceAscSort(), new PriceDescSort(), new PopularSort()];
export const sortStrategyFor = (key) => SORT_STRATEGIES.find((s) => s.key === key) ?? SORT_STRATEGIES[0];
