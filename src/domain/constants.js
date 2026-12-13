// 금액은 모두 원 단위 정수다. (SOT 4장)
export const SHIPPING_FEE = 3000;
export const FREE_SHIPPING_THRESHOLD = 50000;
export const MIN_ORDER_AMOUNT = 10000;

export const calcShippingFee = (subtotal) => (subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE);
export const sumLinePrice = (items) => items.reduce((sum, item) => sum + item.linePrice, 0);

export const CATEGORIES = [
  { code: 'clothing', label: '의류' },
  { code: 'electronics', label: '전자제품' },
  { code: 'book', label: '도서' },
];
export const categoryLabel = (code) => CATEGORIES.find((c) => c.code === code)?.label ?? code;
