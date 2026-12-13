import { Product, requireAttr } from './Product.js';

const ISBN_PATTERN = /^(\d{9}[\dX]|\d{13})$/;

/** @pattern FactoryMethod @role ConcreteProduct */
export class Book extends Product {
  constructor({ author = '', isbn = '', ...rest }) {
    super(rest);
    this.author = author;
    this.isbn = isbn;
  }

  validateAttributes() {
    requireAttr(this.author, '저자(author)');
    requireAttr(ISBN_PATTERN.test(String(this.isbn).replaceAll('-', '')), 'ISBN(10자리 또는 13자리)');
  }

  getSpecLabel() { return `${this.author} · ISBN ${this.isbn}`; }

  getAttributes() { return { author: this.author, isbn: this.isbn }; }
}
