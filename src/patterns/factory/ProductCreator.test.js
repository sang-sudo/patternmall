import { describe, expect, it } from 'vitest';
import { Book } from '../../domain/products/Book.js';
import { Clothing } from '../../domain/products/Clothing.js';
import { Electronics } from '../../domain/products/Electronics.js';
import { Product } from '../../domain/products/Product.js';
import { ProductCreator } from './ProductCreator.js';
import { createProduct, creatorFor } from './creatorFor.js';
import { ElectronicsCreator } from './ElectronicsCreator.js';

const base = { name: '테스트 상품', basePrice: 10000, stock: 5 };
const docs = {
  clothing: { ...base, category: 'clothing', attributes: { sizes: ['S', 'M', 'L'], material: '면 100%' } },
  electronics: { ...base, category: 'electronics', attributes: { warrantyMonths: 12, brand: 'Patternix' } },
  book: { ...base, category: 'book', attributes: { author: 'GoF', isbn: '9780201633610' } },
};

describe('P2 Factory Method — 카테고리별 상품 생성', () => {
  it.each([
    ['clothing', Clothing],
    ['electronics', Electronics],
    ['book', Book],
  ])('%s 문서는 해당 클래스의 인스턴스가 된다', (category, Klass) => {
    const product = createProduct(docs[category]);
    expect(product).toBeInstanceOf(Klass);
    expect(product).toBeInstanceOf(Product);
  });

  it('카테고리마다 getSpecLabel() 결과가 다르다', () => {
    expect(createProduct(docs.clothing).getSpecLabel()).toBe('사이즈 S/M/L · 면 100%');
    expect(createProduct(docs.electronics).getSpecLabel()).toBe('Patternix · 보증 12개월');
    expect(createProduct(docs.book).getSpecLabel()).toBe('GoF · ISBN 9780201633610');
  });

  it('필수 속성이 빠지면 create()가 검증 단계에서 예외를 던진다', () => {
    const noWarranty = { ...docs.electronics, attributes: { brand: 'Patternix' } };
    expect(() => createProduct(noWarranty)).toThrow(/보증 기간/);
    const badIsbn = { ...docs.book, attributes: { author: 'GoF', isbn: '123' } };
    expect(() => createProduct(badIsbn)).toThrow(/ISBN/);
    expect(() => createProduct({ ...docs.clothing, basePrice: 99.5 })).toThrow(/정수/);
  });

  it('알 수 없는 카테고리는 거부한다', () => {
    expect(() => creatorFor('food')).toThrow('Unknown category: food');
  });

  it('create()는 고정 절차이고 하위 Creator만 createProduct를 구현한다', () => {
    expect(new ElectronicsCreator()).toBeInstanceOf(ProductCreator);
    expect(() => new ProductCreator().create(docs.book)).toThrow('createProduct must be implemented');
  });

  it('toData()가 카테고리별 속성을 attributes로 되돌린다', () => {
    expect(createProduct(docs.clothing).toData().attributes).toEqual(docs.clothing.attributes);
  });
});
