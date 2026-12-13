import { ProductItem } from './ProductItem.js';

/**
 * 안쪽 ProductItem을 감싸 옵션 가격과 설명을 누적한다.
 * @pattern Decorator @role Decorator
 */
export class OptionDecorator extends ProductItem {
  /** @param option {code, label, price} — Firestore productOptions 문서 */
  constructor(inner, option) {
    super();
    this.inner = inner;
    this.option = option;
  }

  getPrice() { return this.inner.getPrice() + this.option.price; }
  getDescription() { return `${this.inner.getDescription()} + ${this.option.label}`; }
  getOptionCodes() { return [...this.inner.getOptionCodes(), this.option.code]; }
}
