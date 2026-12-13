// 샘플 상품 사진 (Unsplash 무료 라이선스: https://unsplash.com/license)
// 도서는 실제 표지 대신 일반 책 사진을 쓴다.
const PHOTOS = {
  'clothing-01': '1521572163474-6864f9cf17ab', // 흰 티셔츠
  'clothing-02': '1714143136372-ddaf8b606da7', // 청바지
  'clothing-03': '1773747310662-e7cc9e681226', // 니트
  'clothing-04': '1706765779494-2705542ebe74', // 패딩
  'electronics-01': '1590658268037-6bf12165a8df', // 무선 이어폰
  'electronics-02': '1618384887929-16ec33fab9ef', // 기계식 키보드
  'electronics-03': '1547658718-1cdaa0852790', // 모니터
  'electronics-04': '1624096104992-9b4fa3a279dd', // 스마트 워치
  'book-01': '1519764340700-3db40311f21e', // 빈 표지 책
  'book-02': '1512820790803-83ca734da794', // 책 더미
  'book-03': '1652992386209-afc1f96145f5', // 책상 위의 책
  'book-04': '1672309558498-cfcc89afff25', // 프로그래밍 책 더미
};

export const productImage = (id) => `https://images.unsplash.com/photo-${PHOTOS[id]}?w=600&h=600&fit=crop&q=80`;
export const PRODUCT_IDS = Object.keys(PHOTOS);
