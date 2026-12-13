import { stateFromCode } from '../patterns/state/states/index.js';

/**
 * 주문. 상태별 허용 동작은 현재 상태 객체에 위임한다(switch문 없음).
 * @pattern State @role Context
 */
export class Order {
  constructor(data) {
    Object.assign(this, {
      id: null, items: [], statusHistory: [], couponCode: null, payment: null,
      createdAt: new Date(), updatedAt: new Date(), ...data,
    });
    this.statusHistory = [...this.statusHistory];
    this.state = stateFromCode(data.status, this);
  }

  transitionTo(next) {
    const at = new Date();
    this.statusHistory.push({ from: this.state.code, to: next.code, at });
    this.state = next;
    this.status = next.code;
    this.updatedAt = at;
  }

  prepare() { this.state.prepare(); }
  ship() { this.state.ship(); }
  deliver() { this.state.deliver(); }
  cancel() { this.state.cancel(); }

  /** 이름으로 동작을 실행한다. 허용되지 않으면 IllegalTransitionError. */
  perform(action) {
    if (!['prepare', 'ship', 'deliver', 'cancel'].includes(action)) throw new TypeError(`Unknown action: ${action}`);
    this[action]();
  }

  availableActions() { return this.state.availableActions(); }
  can(action) { return this.state.can(action); }

  get statusLabel() { return this.state.label; }
  get statusTone() { return this.state.tone; }
  get itemCount() { return this.items.reduce((n, i) => n + i.quantity, 0); }
  get title() {
    if (!this.items.length) return '주문';
    return this.items.length > 1 ? `${this.items[0].name} 외 ${this.items.length - 1}건` : this.items[0].name;
  }
}
