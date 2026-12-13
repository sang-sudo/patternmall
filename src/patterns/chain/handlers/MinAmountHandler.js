import { MIN_ORDER_AMOUNT, sumLinePrice } from '../../../domain/constants.js';
import { ValidationError } from '../../../domain/errors.js';
import { ValidationHandler } from '../ValidationHandler.js';

/** @pattern ChainOfResponsibility @role ConcreteHandler */
export class MinAmountHandler extends ValidationHandler {
  constructor(min = MIN_ORDER_AMOUNT) {
    super();
    this.min = min;
  }

  async check({ items }) {
    if (sumLinePrice(items) < this.min) {
      throw new ValidationError('MIN_AMOUNT', `${this.min.toLocaleString('ko-KR')}원 이상 주문할 수 있습니다.`, { min: this.min });
    }
  }
}
