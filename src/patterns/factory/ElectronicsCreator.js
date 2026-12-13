import { Electronics } from '../../domain/products/Electronics.js';
import { ProductCreator } from './ProductCreator.js';

/** @pattern FactoryMethod @role ConcreteCreator */
export class ElectronicsCreator extends ProductCreator {
  createProduct(doc) {
    const { warrantyMonths, brand } = doc.attributes ?? {};
    return new Electronics({ ...doc, warrantyMonths, brand });
  }
}
