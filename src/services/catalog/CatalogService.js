import { createProduct } from '../../patterns/factory/creatorFor.js';

/** 상품·옵션 조회와 관리자 상품 저장. UI는 리포지토리 대신 이 서비스를 부른다. */
export class CatalogService {
  constructor({ products }) {
    this.products = products;
    this.optionsCache = null;
  }

  watchProducts(onChange, onError) { return this.products.watchAll(onChange, onError); }
  getProduct(id) { return this.products.findById(id); }

  async getOptions() {
    this.optionsCache ??= this.products.listOptions().catch((error) => {
      this.optionsCache = null;
      throw error;
    });
    return this.optionsCache;
  }

  /** 폼 값 → Factory Method로 카테고리 객체 생성·검증 → 저장. */
  async saveProduct(values) {
    const product = createProduct(values);
    return this.products.save(product);
  }
}
