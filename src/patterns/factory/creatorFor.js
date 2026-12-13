import { ValidationError } from '../../domain/errors.js';
import { BookCreator } from './BookCreator.js';
import { ClothingCreator } from './ClothingCreator.js';
import { ElectronicsCreator } from './ElectronicsCreator.js';

// 새 카테고리는 Creator 하나를 만들고 여기 한 줄만 추가한다.
const creators = {
  clothing: new ClothingCreator(),
  electronics: new ElectronicsCreator(),
  book: new BookCreator(),
};

export const creatorFor = (category) => {
  const creator = creators[category];
  if (!creator) throw new ValidationError('UNKNOWN_CATEGORY', `Unknown category: ${category}`);
  return creator;
};

/** Firestore 문서(또는 폼 값)를 카테고리에 맞는 Product 객체로 만든다. */
export const createProduct = (doc) => creatorFor(doc.category).create(doc);
