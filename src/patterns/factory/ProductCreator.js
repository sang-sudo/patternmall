/**
 * 생성 절차(생성 → 검증)는 고정하고, 어떤 Product를 만들지는 하위 Creator가 정한다.
 * @pattern FactoryMethod @role Creator
 */
export class ProductCreator {
  create(doc) {
    const product = this.createProduct(doc);
    product.validate();
    return product;
  }

  /** @abstract factory method */
  createProduct() { throw new Error('createProduct must be implemented'); }
}
