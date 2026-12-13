/**
 * 장바구니에 담길 품목의 공통 인터페이스: getPrice(), getDescription().
 * @pattern Decorator @role Component
 */
export class ProductItem {
  getPrice() { throw new Error('getPrice must be implemented'); }
  getDescription() { throw new Error('getDescription must be implemented'); }
  /** 감싼 옵션 코드 목록(안쪽 → 바깥쪽). */
  getOptionCodes() { return []; }
}

/**
 * 옵션이 없는 원본 상품.
 * @pattern Decorator @role ConcreteComponent
 */
export class BaseProductItem extends ProductItem {
  constructor(product) {
    super();
    this.product = product;
  }

  getPrice() { return this.product.basePrice; }
  getDescription() { return this.product.name; }
}
