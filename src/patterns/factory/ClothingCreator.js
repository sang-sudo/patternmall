import { Clothing } from '../../domain/products/Clothing.js';
import { ProductCreator } from './ProductCreator.js';

/** @pattern FactoryMethod @role ConcreteCreator */
export class ClothingCreator extends ProductCreator {
  createProduct(doc) {
    const { sizes, material } = doc.attributes ?? {};
    return new Clothing({ ...doc, sizes, material });
  }
}
