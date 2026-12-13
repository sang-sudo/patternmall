import { OrderState } from '../OrderState.js';
import { CancelledState } from './CancelledState.js';
import { ShippedState } from './ShippedState.js';

/** @pattern State @role ConcreteState */
export class PreparingState extends OrderState {
  code = 'PREPARING';
  label = '배송 준비';
  tone = 'warning';

  ship() { this.order.transitionTo(new ShippedState(this.order)); }
  cancel() { this.order.transitionTo(new CancelledState(this.order)); }
  availableActions() { return ['ship', 'cancel']; }
}
