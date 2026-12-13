import { OrderState } from '../OrderState.js';
import { CancelledState } from './CancelledState.js';
import { PreparingState } from './PreparingState.js';

/** @pattern State @role ConcreteState */
export class PaidState extends OrderState {
  code = 'PAID';
  label = '결제 완료';
  tone = 'primary';

  prepare() { this.order.transitionTo(new PreparingState(this.order)); }
  cancel() { this.order.transitionTo(new CancelledState(this.order)); }
  availableActions() { return ['prepare', 'cancel']; }
}
