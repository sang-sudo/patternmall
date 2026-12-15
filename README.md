# PatternMall — 디자인 패턴 기반 쇼핑몰

React 18 + Vite + Firebase(Auth, Firestore)로 만든 소형 쇼핑몰입니다. 상품 탐색부터 주문 상태 추적까지 GoF 디자인 패턴 10종을 적용했습니다.
설계 기준 문서는 [`PatternMall SOT.md`](./PatternMall%20SOT.md)입니다. 코드와 문서가 다르면 문서를 먼저 고칩니다.

## 적용한 패턴

| # | 패턴 | 적용 기능 | 위치 |
| --- | --- | --- | --- |
| P1 | Singleton | Firebase 초기화 | `src/patterns/singleton/FirebaseClient.js` |
| P2 | Factory Method | 카테고리별 상품 객체 | `src/patterns/factory/`, `src/domain/products/` |
| P3 | Facade | 인증, 주문·결제 절차 | `src/services/auth/AuthFacade.js`, `src/services/checkout/CheckoutFacade.js` |
| P4 | Decorator | 상품 옵션(선물 포장·각인·보증 연장) | `src/patterns/decorator/` |
| P5 | Adapter | 결제 SDK, Firestore 문서 변환 | `src/patterns/adapter/`, `src/vendor/fakepay-sdk.js` |
| P6 | Observer | 로그인 상태, 장바구니, 주문 실시간 반영 | `src/patterns/observer/Subject.js`, `src/store/` |
| P7 | Strategy | 상품 정렬, 쿠폰 할인 | `src/patterns/strategy/` |
| P8 | State | 주문 상태 | `src/patterns/state/`, `src/domain/Order.js` |
| P9 | Command | 장바구니 실행 취소/다시 실행 | `src/patterns/command/` |
| P10 | Chain of Responsibility | 주문 전 검증 | `src/patterns/chain/` |

패턴 클래스 상단에는 `/** @pattern <패턴명> @role <역할> */` 주석이 있습니다.

## 로컬 실행

```bash
npm install
cp .env.example .env      # Firebase 웹 앱 설정값 입력
npm run dev               # http://localhost:5173
```

### Firebase 준비

1. Firebase 콘솔에서 프로젝트를 만들고 웹 앱을 등록해 설정값을 `.env`에 넣습니다.
2. Authentication → 로그인 방법에서 **이메일/비밀번호**와 **Google**을 사용 설정합니다.
3. Firestore Database를 만들고 `firestore.rules` 내용을 규칙 탭에 붙여 넣어 게시합니다
   (또는 Firebase CLI로 `firebase deploy --only firestore:rules`).
4. 샘플 데이터 입력 — 프로젝트 설정 → 서비스 계정 → 새 비공개 키를 `serviceAccount.json`으로 저장한 뒤(커밋 금지):
   ```bash
   npm run seed -- --key ./serviceAccount.json                       # 상품 12, 옵션 3, 쿠폰 3
   npm run seed -- --key ./serviceAccount.json --admin admin@example.com  # 가입한 계정을 관리자로
   ```

## 테스트

```bash
npm test                 # Vitest 전체 (Firebase 없이 실행)
npm run coverage         # src/patterns 커버리지, HTML 보고서는 docs/report/coverage/
npm run lint             # 계층 규칙(no-restricted-imports) 포함
npm run test:rules       # Firestore 보안 규칙 테스트 (Java 11 이상 필요, 에뮬레이터 사용)
```

GitHub Actions(`.github/workflows/ci.yml`)가 push와 Pull Request마다 lint, 단위 테스트, 빌드, 보안 규칙 테스트를 실행합니다.

## 기능 확인 순서

접속 주소: http://s.jedutools.io:22215 (테스트 계정은 LMS 제출란에 기재)

1. 고객으로 로그인 → 카테고리 필터, 정렬, 상품 옵션 선택
2. 장바구니 담기 → 수량 변경 → 삭제 → 실행 취소
3. 주소를 비우고 결제 → 오류 안내 확인 → 주소 입력, 쿠폰 `SALE10` 적용 → 결제
4. 다른 창에서 관리자로 로그인 → 주문 관리에서 배송 준비, 배송 시작 → 고객 화면이 바로 바뀌는지 확인

## AI와 외부 자료 활용

- Claude Code(AI): 설계 문서를 바탕으로 코드, 테스트, 배포 설정, 문서 초안을 작성하는 데 사용했습니다. 자동 테스트와 실제 화면으로 동작을 확인했습니다.
- 상품 사진: Unsplash (`scripts/productImages.js`)
- 라이브러리: `package.json` 참고

## 배포 (JCloud)

`dist/`를 nginx로 서빙합니다. 절차는 SOT 8장, 설정은 `deploy/nginx.conf`, 재배포는 `deploy/deploy.sh`입니다.
JCloud 접속 호스트를 Firebase Authentication → 승인된 도메인에 추가해야 Google 로그인이 동작합니다.

## 계층 규칙

- `pages/`, `components/`는 `firebase/*`를 import하지 않습니다 (ESLint로 강제).
- `patterns/`, `domain/`은 React와 Firebase를 모릅니다. 예외: `patterns/singleton`, `patterns/adapter/*Converter.js`.
- 의존성 조립은 `src/container.js` 한 곳에서 합니다.
