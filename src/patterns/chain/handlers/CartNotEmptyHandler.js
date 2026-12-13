import { ValidationError } from '../../../domain/errors.js';
import { ValidationHandler } from '../ValidationHandler.js';

/** @pattern ChainOfResponsibility @role ConcreteHandler */
export class CartNotEmptyHandler extends ValidationHandler {
  async check({ items }) {
    if (!items?.length) throw new ValidationError('EMPTY_CART', '장바구니가 비어 있습니다.');
  }
}
