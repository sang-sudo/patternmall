import { Product, requireAttr } from './Product.js';

/** @pattern FactoryMethod @role ConcreteProduct */
export class Electronics extends Product {
  constructor({ warrantyMonths, brand = '', ...rest }) {
    super(rest);
    this.warrantyMonths = warrantyMonths;
    this.brand = brand;
  }

  validateAttributes() {
    requireAttr(Number.isInteger(this.warrantyMonths) && this.warrantyMonths >= 0, '보증 기간(warrantyMonths)');
    requireAttr(this.brand, '브랜드(brand)');
  }

  getSpecLabel() { return `${this.brand} · 보증 ${this.warrantyMonths}개월`; }

  getAttributes() { return { warrantyMonths: this.warrantyMonths, brand: this.brand }; }
}
