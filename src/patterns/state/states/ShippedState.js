import { OrderState } from '../OrderState.js';
import { DeliveredState } from './DeliveredState.js';

/** 배송 중에는 취소할 수 없다. @pattern State @role ConcreteState */
export class ShippedState extends OrderState {
  code = 'SHIPPED';
  label = '배송 중';
  tone = 'info';

  deliver() { this.order.transitionTo(new DeliveredState(this.order)); }
  availableActions() { return ['deliver']; }
}
