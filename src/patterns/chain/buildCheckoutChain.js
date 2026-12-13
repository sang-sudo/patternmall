import { MIN_ORDER_AMOUNT } from '../../domain/constants.js';
import { AddressHandler } from './handlers/AddressHandler.js';
import { AuthHandler } from './handlers/AuthHandler.js';
import { CartNotEmptyHandler } from './handlers/CartNotEmptyHandler.js';
import { MinAmountHandler } from './handlers/MinAmountHandler.js';
import { StockHandler } from './handlers/StockHandler.js';

/**
 * 검증 순서: 로그인 → 빈 장바구니 → 재고 → 최소 금액 → 배송지.
 * 로그인부터 확인해 불필요한 재고 조회를 아낀다. 규칙 추가·순서 변경은 이 함수만 고친다.
 */
export const buildCheckoutChain = (productRepo) => {
  const head = new AuthHandler();
  head.setNext(new CartNotEmptyHandler())
    .setNext(new StockHandler(productRepo))
    .setNext(new MinAmountHandler(MIN_ORDER_AMOUNT))
    .setNext(new AddressHandler());
  return head;
};
