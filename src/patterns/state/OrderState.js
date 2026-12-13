import { IllegalTransitionError } from '../../domain/errors.js';

/** 관리자 화면 버튼 순서와 라벨. 고객은 cancel만 쓴다. */
export const ORDER_ACTIONS = [
  { action: 'prepare', label: '배송 준비' },
  { action: 'ship', label: '배송 시작' },
  { action: 'deliver', label: '배송 완료' },
  { action: 'cancel', label: '주문 취소' },
];

/**
 * 주문 상태 공통 인터페이스. 기본 동작은 "허용되지 않은 전이"이고,
 * 각 ConcreteState가 자기에게 허용된 동작만 재정의한다.
 * @pattern State @role State
 */
export class OrderState {
  code = '';
  label = '';
  tone = 'neutral'; // 배지 색
  isFinal = false;

  constructor(order) { this.order = order; }

  prepare() { throw new IllegalTransitionError(this.code, 'prepare'); }
  ship() { throw new IllegalTransitionError(this.code, 'ship'); }
  deliver() { throw new IllegalTransitionError(this.code, 'deliver'); }
  cancel() { throw new IllegalTransitionError(this.code, 'cancel'); }

  availableActions() { return []; }
  can(action) { return this.availableActions().includes(action); }
}
