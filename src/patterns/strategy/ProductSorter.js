import { LatestSort } from './sort/SortStrategy.js';

/**
 * 정렬 전략을 런타임에 교체하며 상품 목록을 정렬한다.
 * @pattern Strategy @role Context
 */
export class ProductSorter {
  constructor(strategy = new LatestSort()) {
    this.strategy = strategy;
  }

  setStrategy(strategy) {
    this.strategy = strategy;
    return this;
  }

  /** 원본을 바꾸지 않고 정렬된 새 배열을 돌려준다. 동률은 이름순. */
  sort(products) {
    return [...products].sort((a, b) => this.strategy.compare(a, b) || a.name.localeCompare(b.name, 'ko'));
  }
}
