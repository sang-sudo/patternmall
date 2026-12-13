import { OrderState } from '../OrderState.js';

/** @pattern State @role ConcreteState */
export class CancelledState extends OrderState {
  code = 'CANCELLED';
  label = '주문 취소';
  tone = 'danger';
  isFinal = true;
}
