import { ValidationError } from '../../../domain/errors.js';
import { CancelledState } from './CancelledState.js';
import { DeliveredState } from './DeliveredState.js';
import { PaidState } from './PaidState.js';
import { PreparingState } from './PreparingState.js';
import { ShippedState } from './ShippedState.js';

const STATES = { PAID: PaidState, PREPARING: PreparingState, SHIPPED: ShippedState, DELIVERED: DeliveredState, CANCELLED: CancelledState };

export const ORDER_STATUSES = Object.keys(STATES);

/** Firestore status 문자열을 상태 객체로 바꾼다. */
export const stateFromCode = (code, order) => {
  const State = STATES[code];
  if (!State) throw new ValidationError('UNKNOWN_STATUS', `알 수 없는 주문 상태: ${code}`);
  return new State(order);
};

/** 표시용 메타데이터(라벨, 배지 색)만 필요할 때. */
export const statusMeta = (code) => {
  const { label, tone } = stateFromCode(code, null);
  return { code, label, tone };
};

export { CancelledState, DeliveredState, PaidState, PreparingState, ShippedState };
