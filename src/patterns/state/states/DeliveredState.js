import { OrderState } from '../OrderState.js';

/** 배송 완료 후에는 아무 동작도 할 수 없다. @pattern State @role ConcreteState */
export class DeliveredState extends OrderState {
  code = 'DELIVERED';
  label = '배송 완료';
  tone = 'success';
  isFinal = true;
}
