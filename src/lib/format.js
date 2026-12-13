// 금액은 정수(원)로 계산하고 표시할 때만 포맷한다. (SOT 6장 규칙 5)
export const won = (amount) => `${(amount ?? 0).toLocaleString('ko-KR')}원`;

export const dateTime = (date) => (date instanceof Date
  ? date.toLocaleString('ko-KR', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
  : '-');
