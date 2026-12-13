import { ValidationError } from '../errors.js';

/**
 * 카테고리 공통 상품. 하위 클래스가 카테고리별 속성·검증·표시를 정한다.
 * @pattern FactoryMethod @role Product
 */
export class Product {
  constructor({
    id = null, name, category, basePrice, stock = 0, salesCount = 0,
    imageUrl = '', description = '', optionCodes = [], createdAt = new Date(),
  }) {
    Object.assign(this, { id, name, category, basePrice, stock, salesCount, imageUrl, description, optionCodes, createdAt });
  }

  validate() {
    if (!this.name?.trim()) throw new ValidationError('INVALID_PRODUCT', '상품명이 필요합니다.');
    if (!Number.isInteger(this.basePrice) || this.basePrice < 0) {
      throw new ValidationError('INVALID_PRODUCT', '가격은 0 이상의 정수(원)여야 합니다.');
    }
    if (!Number.isInteger(this.stock) || this.stock < 0) {
      throw new ValidationError('INVALID_PRODUCT', '재고는 0 이상의 정수여야 합니다.');
    }
    this.validateAttributes();
  }

  /** 하위 클래스가 카테고리별 필수 속성을 검증한다. */
  validateAttributes() {}

  /** 목록·상세에 표시할 카테고리별 스펙 한 줄. */
  getSpecLabel() { throw new Error('getSpecLabel must be implemented'); }

  /** Firestore attributes 필드로 저장할 카테고리별 속성. */
  getAttributes() { return {}; }

  get inStock() { return this.stock > 0; }

  toData() {
    const { name, category, basePrice, stock, salesCount, imageUrl, description, optionCodes, createdAt } = this;
    return { name, category, basePrice, stock, salesCount, imageUrl, description, optionCodes, createdAt, attributes: this.getAttributes() };
  }
}

export const requireAttr = (condition, label) => {
  if (!condition) throw new ValidationError('INVALID_PRODUCT', `${label} 속성이 필요합니다.`, { attribute: label });
};
