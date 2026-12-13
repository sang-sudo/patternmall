// 앱이 던지는 에러는 이 세 종류뿐이다. UI는 code로 메시지를 고른다. (SOT 6장 규칙 6)
class AppError extends Error {
  constructor(code, message) {
    super(message);
    this.name = new.target.name;
    this.code = code;
  }
}

export class ValidationError extends AppError {
  constructor(code, message, details = {}) {
    super(code, message);
    this.details = details;
  }
}

export class PaymentError extends AppError {}

export class IllegalTransitionError extends AppError {
  constructor(from, action) {
    super('ILLEGAL_TRANSITION', `${from} 상태에서는 '${action}' 동작을 할 수 없습니다.`);
    this.from = from;
    this.action = action;
  }
}
