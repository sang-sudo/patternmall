import { Book } from '../../domain/products/Book.js';
import { ProductCreator } from './ProductCreator.js';

/** @pattern FactoryMethod @role ConcreteCreator */
export class BookCreator extends ProductCreator {
  createProduct(doc) {
    const { author, isbn } = doc.attributes ?? {};
    return new Book({ ...doc, author, isbn });
  }
}
