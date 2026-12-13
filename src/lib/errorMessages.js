// UI는 에러 code로 메시지를 고른다. (SOT 6장 규칙 6) 없으면 에러가 가진 메시지를 쓴다.
const MESSAGES = {
  NOT_SIGNED_IN: '로그인이 필요합니다.',
  EMPTY_CART: '장바구니가 비어 있습니다.',
  INVALID_COUPON: '사용할 수 없는 쿠폰입니다. 코드와 유효기간을 확인해 주세요.',
  ILLEGAL_TRANSITION: '현재 주문 상태에서는 할 수 없는 동작입니다.',
  AUTH_FIELDS_REQUIRED: '필수 항목을 모두 입력해 주세요.',
  'auth/invalid-credential': '이메일 또는 비밀번호가 올바르지 않습니다.',
  'auth/wrong-password': '이메일 또는 비밀번호가 올바르지 않습니다.',
  'auth/user-not-found': '이메일 또는 비밀번호가 올바르지 않습니다.',
  'auth/invalid-email': '이메일 형식이 올바르지 않습니다.',
  'auth/email-already-in-use': '이미 가입된 이메일입니다.',
  'auth/weak-password': '비밀번호는 6자 이상이어야 합니다.',
  'auth/too-many-requests': '시도가 너무 많습니다. 잠시 후 다시 시도해 주세요.',
  'auth/popup-closed-by-user': 'Google 로그인 창이 닫혔습니다.',
  'auth/cancelled-popup-request': 'Google 로그인 창이 닫혔습니다.',
  'auth/unauthorized-domain': '이 주소는 Firebase 승인된 도메인에 등록되어 있지 않습니다. 이메일 로그인을 이용해 주세요.',
  'auth/operation-not-allowed': 'Firebase 콘솔에서 이 로그인 방식을 활성화해야 합니다.',
  'permission-denied': '권한이 없습니다.',
  unavailable: '네트워크 연결을 확인해 주세요.',
};

export const messageFor = (error) => MESSAGES[error?.code] ?? error?.message ?? '알 수 없는 오류가 발생했습니다.';
