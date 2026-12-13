import { Product, requireAttr } from './Product.js';

/** @pattern FactoryMethod @role ConcreteProduct */
export class Clothing extends Product {
  constructor({ sizes = [], material = '', ...rest }) {
    super(rest);
    this.sizes = sizes;
    this.material = material;
  }

  validateAttributes() {
    requireAttr(Array.isArray(this.sizes) && this.sizes.length > 0, '사이즈(sizes)');
    requireAttr(this.material, '소재(material)');
  }

  getSpecLabel() { return `사이즈 ${this.sizes.join('/')} · ${this.material}`; }

  getAttributes() { return { sizes: this.sizes, material: this.material }; }
}
