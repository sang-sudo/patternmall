import { ValidationError } from '../../../domain/errors.js';
import { ValidationHandler } from '../ValidationHandler.js';

/** 같은 상품을 옵션만 달리해 여러 줄 담았을 수 있으므로 상품별 수량을 합산해 비교한다. */
export const quantityByProduct = (items) =>
  items.reduce((map, i) => map.set(i.productId, (map.get(i.productId) ?? 0) + i.quantity), new Map());

/** @pattern ChainOfResponsibility @role ConcreteHandler */
export class StockHandler extends ValidationHandler {
  /** @param productRepo { findById(id): Promise<{name, stock}|null> } */
  constructor(productRepo) {
    super();
    this.productRepo = productRepo;
  }

  async check({ items }) {
    for (const [productId, quantity] of quantityByProduct(items)) {
      const product = await this.productRepo.findById(productId);
      const name = product?.name ?? items.find((i) => i.productId === productId)?.name;
      if (!product || product.stock < quantity) {
        throw new ValidationError('OUT_OF_STOCK', `${name}의 재고가 부족합니다. (남은 수량 ${product?.stock ?? 0}개)`,
          { productId, name, stock: product?.stock ?? 0 });
      }
    }
  }
}
