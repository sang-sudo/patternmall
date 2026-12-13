# PatternMall SOT — 디자인 패턴 기반 쇼핑몰

Nov 21, 2026 · @승주

## 1. 개요와 과제 요구사항 매핑

PatternMall은 React + Firebase로 만드는 소형 쇼핑몰이며, 상품 탐색부터 주문 상태 추적까지의 흐름에 GoF 디자인 패턴 10종을 적용한다. 이 문서는 구현·보고서·시연의 단일 기준(Source of Truth)이며, 코드와 이 문서가 다르면 문서를 먼저 고친 뒤 코드를 맞춘다.

- **서비스 한 줄 요약**: 고객은 상품을 검색·정렬하고 옵션을 붙여 장바구니에 담은 뒤 쿠폰을 적용해 주문하고, 관리자가 바꾸는 주문 상태를 실시간으로 본다.
- **역할**: 고객(customer), 관리자(admin) 두 가지. 역할은 Firestore `users/{uid}.role`로 구분한다.
- **패턴 목표**: 필수 8종 + 예비 2종 = 10종. 하나가 약하다고 판정돼도 8종 이상이 유지되게 한다.

| 과제 요구사항 | 충족 방법 | 증빙 위치 |
| --- | --- | --- |
| React 또는 Vue 사용 (Streamlit 금지) | React 18 + Vite | `package.json`, 저장소 |
| Firebase Authentication 로그인 | 이메일/비밀번호 + Google 로그인 | `src/services/auth/AuthFacade.js`, 시연 영상 |
| Firebase로 데이터 저장 | Cloud Firestore (상품, 장바구니, 주문, 쿠폰, 사용자) | 4장 데이터 모델, Firestore 콘솔 캡처 |
| 서로 다른 디자인 패턴 8종 이상 | GoF 10종 (5장) | `src/patterns/**`, 보고서 |
| 패턴별 적용 위치·선택 이유·구조도·핵심 코드·검증 결과 | 5장의 패턴 카드 형식을 그대로 보고서에 옮김 | 보고서 PDF |
| GitHub 저장소 링크 + 커밋 SHA | 제출 직전 `main`의 최종 커밋 SHA 기록 | 9장 제출 체크리스트 |
| JCloud 접속 주소 + 로그인 정보 | nginx로 정적 빌드 서빙, 고객·관리자 테스트 계정 제공 | 8장 배포 절차 |
| 1\~3분 시연 영상 | 9장 시연 시나리오 대본대로 녹화 | 영상 링크 |

## 2. 기술 스택과 아키텍처

별도 백엔드 서버 없이 React SPA가 Firebase에 직접 붙고, JCloud는 빌드된 정적 파일만 서빙한다. 컴포넌트는 Firebase SDK를 직접 부르지 않고 반드시 서비스/패턴 계층을 거친다.

| 영역 | 선택 | 비고 |
| --- | --- | --- |
| 프런트엔드 | React 18, Vite 5, React Router 6 | JavaScript(ES2022). TypeScript는 선택 |
| 상태 관리 | React Context + 직접 만든 Observer 스토어 | Redux·Zustand 미사용 (Observer를 직접 보여주기 위함) |
| 스타일 | CSS Modules 또는 Tailwind 중 하나 | 패턴과 무관, 자유 |
| 인증 | Firebase Authentication | 이메일/비밀번호, Google |
| 데이터 | Cloud Firestore | 실시간 구독 `onSnapshot`, 트랜잭션 |
| 이미지 | 상품 이미지 URL 문자열 | Storage는 선택. 기본은 공개 이미지 URL |
| 결제 | Mock 결제 모듈 | Adapter로 감싸 실제 PG 교체 가능 구조 |
| 테스트 | Vitest + @testing-library/react | 패턴별 단위 테스트 |
| 배포 | JCloud VM + nginx | `dist/` 정적 서빙, SPA fallback |

계층은 위에서 아래로만 호출한다.

1. **UI 계층** (`pages/`, `components/`): 화면 렌더링과 사용자 입력만 담당한다. 스토어와 서비스의 Facade만 부른다.
2. **훅·스토어 계층** (`hooks/`, `store/`): Observer Subject를 React 상태로 연결한다.
3. **서비스 계층** (`services/`): Facade와 Repository가 도메인·패턴을 조합하고 인프라를 통해 Firebase를 호출한다.
4. **도메인·패턴 계층** (`patterns/`, `domain/`): 가격 계산, 상태 전이, 검증 등 순수 로직. Firebase와 React를 모른다.
5. **인프라 계층** (`patterns/singleton`, `patterns/adapter`): Singleton이 Firebase 앱·Auth·Firestore를 한 번만 초기화하고, Adapter가 문서 변환과 결제 SDK를 감싼다.

도메인·패턴 계층이 Firebase를 모르기 때문에 패턴 단위 테스트를 Firebase 없이 돌릴 수 있다. 이것이 보고서의 ‘검증 결과’ 근거가 된다.

&#91;embedded content: PatternMall 계층 구조 · 7개 구성 요소\]

UI에서 Firebase까지 가는 길은 인프라 계층 하나뿐이고, 왼쪽 세로선은 UI가 스토어를 건너뛰고 Facade를 바로 부르는 경로다.

## 3. 기능 명세와 화면·라우트

기능은 패턴이 드러나는 것만 남기고 나머지는 범위 밖으로 둔다. P0은 제출 필수, P1은 시간이 남으면 한다.

| ID | 기능 | 역할 | 우선순위 | 관련 패턴 | 완료 기준 |
| --- | --- | --- | --- | --- | --- |
| F01 | 회원가입 (이메일/비밀번호) | 전체 | P0 | Facade, Singleton | 가입 시 `users/{uid}` 문서 생성, role=customer |
| F02 | 로그인 (이메일, Google), 로그아웃 | 전체 | P0 | Facade, Observer | 새로고침 후에도 로그인 유지, 헤더에 이름 표시 |
| F03 | 상품 목록, 카테고리 필터, 검색 | 전체 | P0 | Factory Method, Adapter | Firestore 상품이 카테고리별 객체로 표시 |
| F04 | 상품 정렬 (최신순, 낮은 가격순, 높은 가격순, 인기순) | 전체 | P0 | Strategy | 드롭다운 변경 시 즉시 재정렬 |
| F05 | 상품 상세 + 옵션 (선물 포장, 보증 연장, 각인 등) | 고객 | P0 | Decorator | 옵션 선택마다 가격·설명 갱신 |
| F06 | 장바구니 담기·삭제·수량 변경, 실행 취소/다시 실행 | 고객 | P0 | Command, Observer | Ctrl+Z / Ctrl+Shift+Z 동작, 헤더 배지 개수 동기화 |
| F07 | 쿠폰 적용 (정액, 정률, 무료배송) | 고객 | P0 | Strategy | 쿠폰별 최종 금액 정확 |
| F08 | 주문 전 검증 (로그인, 재고, 최소 금액, 배송지) | 고객 | P0 | Chain of Responsibility | 실패한 단계의 메시지 표시 |
| F09 | 결제(Mock) 및 주문 생성 | 고객 | P0 | Facade, Adapter | 트랜잭션으로 재고 차감 + 주문 저장 + 장바구니 비우기 |
| F10 | 내 주문 내역, 실시간 상태 표시, 주문 취소 | 고객 | P0 | State, Observer | 관리자 변경이 새로고침 없이 반영 |
| F11 | 주문 관리 (상태 변경) | 관리자 | P0 | State | 허용되지 않은 전이 버튼은 비활성 |
| F12 | 상품 등록·수정 | 관리자 | P1 | Factory Method | 카테고리별 필드 폼 변경 |
| F13 | 리뷰, 찜 | 고객 | P1 | — | 범위 밖 후보 |

라우트와 접근 권한:

| 경로 | 화면 | 접근 |
| --- | --- | --- |
| `/` | 상품 목록 (검색·필터·정렬) | 누구나 |
| `/products/:id` | 상품 상세 + 옵션 | 누구나 |
| `/login`, `/signup` | 로그인, 회원가입 | 비로그인 |
| `/cart` | 장바구니 | 고객 |
| `/checkout` | 배송지, 쿠폰, 결제 | 고객 |
| `/orders`, `/orders/:id` | 내 주문 내역·상세 | 고객 |
| `/admin/orders` | 주문 관리 | 관리자 |
| `/admin/products` | 상품 관리 (P1) | 관리자 |

라우트 보호는 `RequireAuth`, `RequireAdmin` 래퍼 컴포넌트로 처리한다. 이것은 패턴 개수에 세지 않는다.

## 4. Firestore 데이터 모델과 보안 규칙

컬렉션은 5개(`users`, `users/{uid}/cart`, `products`, `productOptions`, `coupons`, `orders`)이며, 필드명은 camelCase, 시각은 Firestore `Timestamp`로 저장하고 앱 안에서는 Adapter가 `Date`로 바꾼다. 금액은 모두 원 단위 정수다.

| 컬렉션 | 문서 ID | 주요 필드 | 쓰기 주체 |
| --- | --- | --- | --- |
| `users` | Auth uid | `email`, `displayName`, `role`("customer" \| "admin"), `createdAt` | 본인(role 제외) |
| `users/{uid}/cart` | 자동 | `productId`, `name`, `unitPrice`, `optionCodes[]`, `quantity`, `linePrice`, `addedAt` | 본인 |
| `products` | 자동 | `name`, `category`("clothing" \| "electronics" \| "book"), `basePrice`, `stock`, `salesCount`, `imageUrl`, `description`, `attributes`(카테고리별), `optionCodes[]`, `createdAt` | 관리자, 주문 트랜잭션(재고·판매량만) |
| `productOptions` | 옵션 코드 | `label`, `price`, `categories[]` (예: giftWrap 3000, engraving 5000, extendedWarranty 30000) | 관리자 |
| `coupons` | 쿠폰 코드 | `type`("fixed" \| "percent" \| "freeShipping"), `value`, `minAmount`, `active`, `expiresAt` | 관리자 |
| `orders` | 자동 | `userId`, `items[]`, `subtotal`, `discount`, `shippingFee`, `total`, `couponCode`, `shippingAddress`, `payment{method, transactionId}`, `status`, `statusHistory[]`, `createdAt`, `updatedAt` | 고객(생성·취소), 관리자(상태) |

`attributes` 예시는 clothing이면 `{sizes:["S","M","L"], material}`, electronics면 `{warrantyMonths, brand}`, book이면 `{author, isbn}`다. 카테고리별 차이는 Factory Method가 흡수한다.

주문 상태 값은 `PAID`(결제 완료), `PREPARING`(배송 준비), `SHIPPED`(배송 중), `DELIVERED`(배송 완료), `CANCELLED`(취소) 5개이며, 허용 전이는 5장 State 패턴에서 정의한다. 배송비는 3,000원, 50,000원 이상 무료로 고정한다.

`firestore.rules` 초안:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{db}/documents {
    function signedIn() { return request.auth != null; }
    function isAdmin() {
      return signedIn() &&
        get(/databases/$(db)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }

    match /users/{uid} {
      allow read: if signedIn() && (request.auth.uid == uid || isAdmin());
      allow create: if request.auth.uid == uid && request.resource.data.role == 'customer';
      allow update: if request.auth.uid == uid &&
        request.resource.data.role == resource.data.role;
      match /cart/{itemId} {
        allow read, write: if request.auth.uid == uid;
      }
    }

    match /products/{id} {
      allow read: if true;
      allow create, delete: if isAdmin();
      // 고객은 주문 트랜잭션에서 stock, salesCount만 바꿀 수 있다
      allow update: if isAdmin() || (signedIn() &&
        request.resource.data.diff(resource.data).affectedKeys().hasOnly(['stock', 'salesCount']) &&
        request.resource.data.stock >= 0);
    }

    match /productOptions/{code} { allow read: if true; allow write: if isAdmin(); }
    match /coupons/{code}        { allow read: if signedIn(); allow write: if isAdmin(); }

    match /orders/{id} {
      allow read: if signedIn() && (resource.data.userId == request.auth.uid || isAdmin());
      allow create: if signedIn() && request.resource.data.userId == request.auth.uid &&
        request.resource.data.status == 'PAID';
      allow update: if isAdmin() || (resource.data.userId == request.auth.uid &&
        request.resource.data.status == 'CANCELLED' &&
        resource.data.status in ['PAID', 'PREPARING']);
    }
  }
}
```

관리자 계정은 콘솔에서 `users/{uid}.role`을 `admin`으로 직접 바꾼다. 샘플 상품 12개, 옵션 3개, 쿠폰 3개(`WELCOME5000` 정액, `SALE10` 10%, `FREESHIP`)는 `scripts/seed.js`로 넣는다.

## 5. 디자인 패턴 10종 명세

생성 2종, 구조 3종, 행위 5종의 GoF 패턴을 각각 다른 기능에 적용한다. 각 패턴은 `src/patterns/<패턴명>/`에 두고 테스트 파일을 같은 폴더에 둔다. 아래 카드 형식(위치 · 이유 · 구조도 · 핵심 코드 · 검증)을 보고서에 그대로 옮긴다.

| # | 패턴 | 분류 | 적용 기능 | 해결하는 문제 | 구분 |
| --- | --- | --- | --- | --- | --- |
| P1 | Singleton | 생성 | Firebase 초기화 | 중복 초기화 오류, 연결 중복 | 필수 |
| P2 | Factory Method | 생성 | 카테고리별 상품 객체 생성 | 카테고리마다 다른 필드·검증 로직 | 필수 |
| P3 | Facade | 구조 | 인증, 주문·결제 절차 | UI가 여러 하위 서비스를 직접 호출 | 필수 |
| P4 | Decorator | 구조 | 상품 옵션(선물 포장·각인·보증 연장) | 옵션 조합 수만큼 서브클래스 폭발 | 필수 |
| P5 | Adapter | 구조 | 외부 결제 SDK, Firestore 문서 변환 | 인터페이스 불일치, DB 구조 의존 | 예비 |
| P6 | Observer | 행위 | 로그인 상태, 장바구니, 주문 실시간 반영 | 한 변경에 여러 화면이 반응 | 필수 |
| P7 | Strategy | 행위 | 상품 정렬, 쿠폰 할인 | 알고리즘 교체·추가가 if/switch로 불어남 | 필수 |
| P8 | State | 행위 | 주문 상태 | 상태마다 허용 동작이 다름 | 필수 |
| P9 | Command | 행위 | 장바구니 실행 취소/다시 실행 | 조작을 되돌리려면 조작 자체를 객체로 | 필수 |
| P10 | Chain of Responsibility | 행위 | 주문 전 검증 | 검증 규칙 추가·순서 변경이 어려움 | 예비 |

패턴 개수 인정을 위한 규칙: React Hooks, Context, Repository, MVC는 패턴으로 세지 않는다. 라이브러리 기능을 가리키는 대신 직접 만든 클래스가 있어야 한다.

### P1. Singleton — Firebase 클라이언트

- **적용 위치**: `src/patterns/singleton/FirebaseClient.js` (다른 모듈은 `FirebaseClient.getInstance()`만 사용)
- **선택 이유**: `initializeApp`이 두 번 불리면 `app/duplicate-app` 오류가 나고, Vite HMR 중에도 인스턴스가 하나여야 Auth 세션과 Firestore 구독이 꼬이지 않는다.
- **검증**: `FirebaseClient.test.js` — `getInstance()`를 두 번 호출한 결과가 `toBe`로 같고, `new FirebaseClient()` 직접 호출 시 예외가 난다.

```mermaid
classDiagram
  class FirebaseClient {
    -static instance
    +app
    +auth
    +db
    +static getInstance() FirebaseClient
  }
  AuthFacade ..> FirebaseClient
  ProductRepository ..> FirebaseClient
```

```javascript
export class FirebaseClient {
  static #instance = null;
  static #creating = false;

  constructor() {
    if (!FirebaseClient.#creating) throw new Error('Use FirebaseClient.getInstance()');
    this.app = getApps().length ? getApp() : initializeApp(firebaseConfig);
    this.auth = getAuth(this.app);
    this.db = getFirestore(this.app);
  }

  static getInstance() {
    if (!FirebaseClient.#instance) {
      FirebaseClient.#creating = true;
      FirebaseClient.#instance = new FirebaseClient();
      FirebaseClient.#creating = false;
    }
    return FirebaseClient.#instance;
  }
}
```

### P2. Factory Method — 카테고리별 상품 생성

- **적용 위치**: `src/patterns/factory/ProductCreator.js`, `ClothingCreator.js`, `ElectronicsCreator.js`, `BookCreator.js`, 도메인 클래스는 `src/domain/products/`
- **선택 이유**: 의류는 사이즈, 전자제품은 보증 기간, 도서는 ISBN처럼 카테고리마다 필드·검증·표시 정보가 다르다. 생성 절차(생성 → 검증)는 상위 클래스가 고정하고, 어떤 객체를 만들지는 하위 Creator가 정한다. 새 카테고리는 Creator 하나만 추가하면 된다.
- **검증**: `ProductCreator.test.js` — category별로 `instanceof Clothing / Electronics / Book`, `getSpecLabel()` 결과, 필수 속성 누락 시 예외.

```mermaid
classDiagram
  class ProductCreator {
    <<abstract>>
    +create(doc) Product
    #createProduct(doc)* Product
  }
  ProductCreator <|-- ClothingCreator
  ProductCreator <|-- ElectronicsCreator
  ProductCreator <|-- BookCreator
  class Product {
    <<abstract>>
    +getSpecLabel()* string
    +validate()
  }
  Product <|-- Clothing
  Product <|-- Electronics
  Product <|-- Book
  ClothingCreator ..> Clothing : creates
  ElectronicsCreator ..> Electronics : creates
  BookCreator ..> Book : creates
```

```javascript
export class ProductCreator {
  create(doc) {                    // 템플릿 역할의 고정 절차
    const product = this.createProduct(doc);
    product.validate();
    return product;
  }
  createProduct() { throw new Error('createProduct must be implemented'); }
}

export class ElectronicsCreator extends ProductCreator {
  createProduct(doc) { return new Electronics({ ...doc, warrantyMonths: doc.attributes.warrantyMonths }); }
}

const creators = { clothing: new ClothingCreator(), electronics: new ElectronicsCreator(), book: new BookCreator() };
export const creatorFor = (category) => creators[category] ?? (() => { throw new Error(`Unknown category: ${category}`); })();
```

### P3. Facade — 인증과 주문 절차

- **적용 위치**: `src/services/auth/AuthFacade.js`, `src/services/checkout/CheckoutFacade.js`
- **선택 이유**: 주문 하나에 검증 체인, 할인 계산, 결제 Adapter, Firestore 트랜잭션(재고 차감 + 주문 생성), 장바구니 비우기까지 5개 하위 시스템이 엮인다. UI는 `checkout.placeOrder()` 한 줄만 알면 된다. 가입도 같은 이유로 `createUserWithEmailAndPassword` + `users` 문서 생성 + `updateProfile`을 `AuthFacade.signUp()`으로 묶는다.
- **검증**: `CheckoutFacade.test.js` — 하위 서비스를 mock으로 주입해 호출 순서(validate → price → pay → save → clear)와 결제 실패 시 저장을 하지 않는지 확인. 추가로 `src/pages`에 `firebase/` import가 없는지 ESLint `no-restricted-imports`로 강제.

```mermaid
classDiagram
  class CheckoutFacade {
    +placeOrder(user, cart, couponCode, address) Order
  }
  CheckoutFacade --> CheckoutValidator : P10
  CheckoutFacade --> PricingService : P7
  CheckoutFacade --> PaymentGateway : P5
  CheckoutFacade --> OrderRepository
  CheckoutFacade --> CartStore : P6
  CheckoutPage --> CheckoutFacade
```

```javascript
export class CheckoutFacade {
  constructor({ validator, pricing, payment, orders, cart }) {
    Object.assign(this, { validator, pricing, payment, orders, cart });
  }

  async placeOrder({ user, couponCode, address }) {
    const items = this.cart.getItems();
    await this.validator.handle({ user, items, address });           // 실패 시 ValidationError
    const bill = await this.pricing.calculate(items, couponCode);    // subtotal, discount, shippingFee, total
    const receipt = await this.payment.pay({ amount: bill.total, orderName: items[0].name });
    const order = await this.orders.createWithStock({ user, items, bill, address, receipt });
    await this.cart.clear();
    return order;
  }
}
```

### P4. Decorator — 상품 옵션

- **적용 위치**: `src/patterns/decorator/ProductItem.js`, `OptionDecorator.js`, `GiftWrap.js`, `Engraving.js`, `ExtendedWarranty.js`, 조립은 `decorateWithOptions()`
- **선택 이유**: 옵션 3개만 돼도 조합이 8가지다. 서브클래스로 만들면 폭발하지만, Decorator는 옵션을 런타임에 겹겹이 감싸 가격과 설명을 누적한다. 옵션 가격은 Firestore `productOptions`에서 읽어 교과서 예제와 달리 데이터 기반으로 조립한다.
- **검증**: `Decorator.test.js` — 기본가 100,000원 상품에 선물 포장(3,000) + 보증 연장(30,000)을 감싸면 133,000원, 설명이 “상품명 + 선물 포장 + 보증 연장”. 감싸는 순서를 바꿔도 가격이 같은지도 확인.

```mermaid
classDiagram
  class ProductItem {
    <<interface>>
    +getPrice() number
    +getDescription() string
  }
  ProductItem <|.. BaseProductItem
  ProductItem <|.. OptionDecorator
  OptionDecorator o-- ProductItem : wraps
  OptionDecorator <|-- GiftWrap
  OptionDecorator <|-- Engraving
  OptionDecorator <|-- ExtendedWarranty
```

```javascript
export class OptionDecorator {
  constructor(inner, option) { this.inner = inner; this.option = option; } // option: {code, label, price}
  getPrice() { return this.inner.getPrice() + this.option.price; }
  getDescription() { return `${this.inner.getDescription()} + ${this.option.label}`; }
}
export class GiftWrap extends OptionDecorator {}
export class Engraving extends OptionDecorator {
  constructor(inner, option, text) { super(inner, option); this.text = text; }
  getDescription() { return `${super.getDescription()}("${this.text}")`; }
}

const decorators = { giftWrap: GiftWrap, engraving: Engraving, extendedWarranty: ExtendedWarranty };
export const decorateWithOptions = (product, selected, optionDocs, engravingText = '') =>
  selected.reduce((item, code) => new decorators[code](item, optionDocs[code], engravingText), new BaseProductItem(product));
```

### P5. Adapter — 외부 결제 SDK와 Firestore 문서

- **적용 위치**: `src/patterns/adapter/PaymentGateway.js`(타깃 인터페이스), `FakePayAdapter.js`, 가짜 외부 SDK `src/vendor/fakepay-sdk.js`, Firestore 변환은 `src/patterns/adapter/productConverter.js`
- **선택 이유**: 외부 결제 SDK는 콜백 기반 `requestPayment({amt, goods}, cb)`이고 우리 코드는 Promise 기반 `pay({amount, orderName})`를 원한다. Adapter가 이 차이를 흡수해 실제 PG(토스페이먼츠 등)로 바꿔도 Adapter만 교체한다. Firestore `withConverter`도 같은 원리로 문서와 도메인 객체(Factory Method 결과)를 잇는다.
- **검증**: `FakePayAdapter.test.js` — SDK 성공 콜백이 `{transactionId, paidAt}`로 resolve되고 실패 코드가 `PaymentError`로 reject되는지. `productConverter.test.js` — `Timestamp` ↔ `Date` 왕복 변환이 값을 보존하는지.

```mermaid
classDiagram
  class PaymentGateway {
    <<interface>>
    +pay(amount, orderName) Promise~Receipt~
  }
  class FakePayAdapter {
    -sdk FakePaySDK
    +pay(amount, orderName)
  }
  class FakePaySDK {
    +requestPayment(params, callback)
  }
  PaymentGateway <|.. FakePayAdapter
  FakePayAdapter --> FakePaySDK : adapts
  CheckoutFacade --> PaymentGateway
```

```javascript
export class FakePayAdapter /* implements PaymentGateway */ {
  constructor(sdk) { this.sdk = sdk; }
  pay({ amount, orderName }) {
    return new Promise((resolve, reject) => {
      this.sdk.requestPayment({ amt: amount, goods: orderName }, (res) => {
        if (res.code === '0000') resolve({ method: 'fakepay', transactionId: res.tid, paidAt: new Date(res.ts) });
        else reject(new PaymentError(res.code, res.msg));
      });
    });
  }
}
```

### P6. Observer — 로그인 상태, 장바구니, 주문 실시간 반영

- **적용 위치**: `src/patterns/observer/Subject.js`, 구체 Subject는 `src/store/AuthStore.js`, `CartStore.js`, `OrderWatcher.js`, React 연결은 `src/hooks/useSubject.js`
- **선택 이유**: 장바구니 하나가 바뀌면 헤더 배지, 장바구니 화면, 결제 금액이 동시에 갱신돼야 한다. 관리자가 주문 상태를 바꾸면 고객 화면도 즉시 바뀌어야 한다. Firestore `onSnapshot`과 `onAuthStateChanged`를 직접 만든 Subject가 감싸고, 컴포넌트는 Observer로 구독만 한다.
- **검증**: `Subject.test.js` — 구독자 3개가 notify 1회에 모두 호출되고, 해제한 구독자는 호출되지 않는다. 시연 영상에서 브라우저 창 2개(고객/관리자)를 나란히 두고 상태 변경 즉시 반영을 보여준다.

```mermaid
classDiagram
  class Subject {
    -observers Set
    +subscribe(fn) unsubscribe
    +notify()
    +getSnapshot()
  }
  Subject <|-- AuthStore
  Subject <|-- CartStore
  Subject <|-- OrderWatcher
  CartStore ..> Firestore : onSnapshot
  Header ..> CartStore : observes
  CartPage ..> CartStore : observes
  CheckoutPage ..> CartStore : observes
```

```javascript
export class Subject {
  #observers = new Set();
  subscribe(observer) {
    this.#observers.add(observer);
    return () => this.#observers.delete(observer);
  }
  notify() { this.#observers.forEach((o) => o(this.getSnapshot())); }
  getSnapshot() { throw new Error('getSnapshot must be implemented'); }
}

export class CartStore extends Subject {
  #items = [];
  connect(uid) {
    return onSnapshot(cartCol(uid), (snap) => {
      this.#items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      this.notify();
    });
  }
  getSnapshot() { return this.#items; }
  getCount() { return this.#items.reduce((n, i) => n + i.quantity, 0); }
}

// React 연결
export const useSubject = (subject) =>
  useSyncExternalStore((cb) => subject.subscribe(cb), () => subject.getSnapshot());
```

### P7. Strategy — 상품 정렬과 쿠폰 할인

- **적용 위치**: `src/patterns/strategy/sort/*.js` + Context `ProductSorter.js`, `src/patterns/strategy/discount/*.js` + Context `PricingService.js`
- **선택 이유**: 정렬 4종과 할인 4종(정액·정률·무료배송·없음)은 모두 ‘같은 입력, 다른 알고리즘’이다. 런타임에 드롭다운이나 쿠폰 코드로 전략을 교체하고, 새 정책은 클래스 하나만 추가한다(OCP). 쿠폰 문서의 `type`으로 전략을 고른다.
- **검증**: `sort.test.js` — 같은 상품 배열에 전략별 정렬 결과의 id 순서. `discount.test.js` — 소계 60,000원일 때 Fixed(5,000) → 55,000, Percent(10) → 54,000, FreeShipping → 배송비 0, `minAmount` 미달 쿠폰은 할인 0.

```mermaid
classDiagram
  class DiscountStrategy {
    <<interface>>
    +apply(subtotal, shippingFee) Bill
  }
  DiscountStrategy <|.. NoDiscount
  DiscountStrategy <|.. FixedAmountDiscount
  DiscountStrategy <|.. PercentDiscount
  DiscountStrategy <|.. FreeShippingDiscount
  PricingService o-- DiscountStrategy
  class SortStrategy {
    <<interface>>
    +compare(a, b) number
  }
  SortStrategy <|.. LatestSort
  SortStrategy <|.. PriceAscSort
  SortStrategy <|.. PriceDescSort
  SortStrategy <|.. PopularSort
  ProductSorter o-- SortStrategy
```

```javascript
export class PercentDiscount {
  constructor({ value, minAmount = 0 }) { this.rate = value / 100; this.minAmount = minAmount; }
  apply(subtotal, shippingFee) {
    const discount = subtotal >= this.minAmount ? Math.floor(subtotal * this.rate) : 0;
    return { subtotal, discount, shippingFee, total: subtotal - discount + shippingFee };
  }
}

const strategies = { fixed: FixedAmountDiscount, percent: PercentDiscount, freeShipping: FreeShippingDiscount };

export class PricingService {
  setStrategy(strategy) { this.strategy = strategy; }
  async calculate(items, couponCode) {
    const coupon = couponCode ? await couponRepo.findActive(couponCode) : null;
    this.setStrategy(coupon ? new strategies[coupon.type](coupon) : new NoDiscount());
    const subtotal = items.reduce((s, i) => s + i.linePrice, 0);
    const shippingFee = subtotal >= 50000 ? 0 : 3000;
    return this.strategy.apply(subtotal, shippingFee);
  }
}
```

### P8. State — 주문 상태

- **적용 위치**: `src/patterns/state/OrderState.js`, 상태 클래스 5개(`PaidState`, `PreparingState`, `ShippedState`, `DeliveredState`, `CancelledState`), Context는 `src/domain/Order.js`
- **선택 이유**: ‘취소는 배송 준비까지만’, ‘배송 완료 후에는 아무것도 못 함’처럼 상태마다 허용 동작이 다르다. switch문 대신 상태 객체가 자기 다음 상태와 화면 표시(라벨, 배지 색, 버튼)를 안다. 관리자 화면 버튼과 고객 취소 버튼은 `order.availableActions()`로 그린다. Firestore 보안 규칙(4장)이 같은 전이를 서버에서도 막는다.
- **검증**: `OrderState.test.js` — 허용 전이 4개 성공, `DELIVERED → cancel()`과 `SHIPPED → cancel()`은 `IllegalTransitionError`, 각 전이가 `statusHistory`에 기록.

```mermaid
stateDiagram-v2
  [*] --> PAID : 결제 성공
  PAID --> PREPARING : prepare (관리자)
  PREPARING --> SHIPPED : ship (관리자)
  SHIPPED --> DELIVERED : deliver (관리자)
  PAID --> CANCELLED : cancel (고객/관리자)
  PREPARING --> CANCELLED : cancel (고객/관리자)
  DELIVERED --> [*]
  CANCELLED --> [*]
```

```javascript
export class OrderState {
  constructor(order) { this.order = order; }
  prepare() { throw new IllegalTransitionError(this.code, 'prepare'); }
  ship()    { throw new IllegalTransitionError(this.code, 'ship'); }
  deliver() { throw new IllegalTransitionError(this.code, 'deliver'); }
  cancel()  { throw new IllegalTransitionError(this.code, 'cancel'); }
  availableActions() { return []; }
}

export class PaidState extends OrderState {
  code = 'PAID'; label = '결제 완료';
  prepare() { this.order.transitionTo(new PreparingState(this.order)); }
  cancel()  { this.order.transitionTo(new CancelledState(this.order)); }
  availableActions() { return ['prepare', 'cancel']; }
}

// Context
export class Order {
  constructor(data) { Object.assign(this, data); this.state = stateFromCode(data.status, this); }
  transitionTo(next) {
    this.statusHistory.push({ from: this.state.code, to: next.code, at: new Date() });
    this.state = next;
    this.status = next.code;
  }
  prepare() { this.state.prepare(); }
  ship()    { this.state.ship(); }
  deliver() { this.state.deliver(); }
  cancel()  { this.state.cancel(); }
  availableActions() { return this.state.availableActions(); }
}
```

### P9. Command — 장바구니 실행 취소/다시 실행

- **적용 위치**: `src/patterns/command/CartCommand.js`(`AddItemCommand`, `RemoveItemCommand`, `ChangeQuantityCommand`), `CommandHistory.js`, Receiver는 `CartRepository`
- **선택 이유**: ‘삭제했는데 실수였다’를 되돌리려면 조작과 그 역연산을 함께 가진 객체가 필요하다. 각 Command가 `execute()`/`undo()`를 갖고 이전 값을 스스로 저장한다. Invoker(`CommandHistory`)는 undo/redo 스택을 최대 20개까지 관리하고, UI는 삭제 후 “실행 취소” 토스트와 Ctrl+Z/Ctrl+Shift+Z를 제공한다.
- **검증**: `Command.test.js` — 메모리 Receiver로 담기 → 수량 3 → 삭제 후 undo 3회하면 빈 장바구니, redo 1회하면 다시 1개. 새 명령 실행 시 redo 스택이 비워지는지.

```mermaid
classDiagram
  class Command {
    <<interface>>
    +execute()
    +undo()
    +label string
  }
  Command <|.. AddItemCommand
  Command <|.. RemoveItemCommand
  Command <|.. ChangeQuantityCommand
  class CommandHistory {
    -undoStack
    -redoStack
    +run(cmd)
    +undo()
    +redo()
  }
  CommandHistory o-- Command
  AddItemCommand --> CartRepository : receiver
  RemoveItemCommand --> CartRepository : receiver
  ChangeQuantityCommand --> CartRepository : receiver
  CartPage --> CommandHistory : invoker 사용
```

```javascript
export class RemoveItemCommand {
  constructor(cartRepo, item) { this.cartRepo = cartRepo; this.item = item; this.label = `${item.name} 삭제`; }
  async execute() { await this.cartRepo.remove(this.item.id); }
  async undo()    { await this.cartRepo.restore(this.item); }   // 같은 id로 다시 쓰기
}

export class CommandHistory extends Subject {
  #undo = []; #redo = [];
  async run(cmd) {
    await cmd.execute();
    this.#undo.push(cmd); if (this.#undo.length > 20) this.#undo.shift();
    this.#redo = []; this.notify();
  }
  async undo() { const c = this.#undo.pop(); if (!c) return; await c.undo(); this.#redo.push(c); this.notify(); }
  async redo() { const c = this.#redo.pop(); if (!c) return; await c.execute(); this.#undo.push(c); this.notify(); }
  getSnapshot() { return { canUndo: this.#undo.length > 0, canRedo: this.#redo.length > 0, last: this.#undo.at(-1)?.label }; }
}
```

### P10. Chain of Responsibility — 주문 전 검증

- **적용 위치**: `src/patterns/chain/ValidationHandler.js`, 핸들러 5개(`AuthHandler`, `CartNotEmptyHandler`, `StockHandler`, `MinAmountHandler`, `AddressHandler`), 조립은 `buildCheckoutChain()`
- **선택 이유**: 검증 규칙이 늘어나도 각 규칙은 독립적이고 순서가 의미가 있다(로그인부터 확인해야 재고 조회 비용을 아낌). 핸들러를 사슬로 엮으면 규칙 추가·제거·순서 변경이 조립 코드 한 줄로 끝난다. 최소 주문 금액은 10,000원으로 둔다.
- **검증**: `Chain.test.js` — 비로그인이면 `AuthHandler`에서 멈추고 뒷 핸들러는 호출되지 않음(spy), 재고 부족 시 `code: 'OUT_OF_STOCK'`와 상품명, 모든 조건 통과 시 resolve.

```mermaid
classDiagram
  class ValidationHandler {
    <<abstract>>
    -next ValidationHandler
    +setNext(h) ValidationHandler
    +handle(ctx)
    #check(ctx)*
  }
  ValidationHandler <|-- AuthHandler
  ValidationHandler <|-- CartNotEmptyHandler
  ValidationHandler <|-- StockHandler
  ValidationHandler <|-- MinAmountHandler
  ValidationHandler <|-- AddressHandler
  ValidationHandler o-- ValidationHandler : next
```

```javascript
export class ValidationHandler {
  #next = null;
  setNext(handler) { this.#next = handler; return handler; }   // 체이닝용
  async handle(ctx) {
    await this.check(ctx);                 // 실패하면 ValidationError를 던져 체인 중단
    return this.#next ? this.#next.handle(ctx) : true;
  }
  async check() { throw new Error('check must be implemented'); }
}

export class MinAmountHandler extends ValidationHandler {
  constructor(min = 10000) { super(); this.min = min; }
  async check({ items }) {
    const subtotal = items.reduce((s, i) => s + i.linePrice, 0);
    if (subtotal < this.min) throw new ValidationError('MIN_AMOUNT', `${this.min.toLocaleString()}원 이상 주문할 수 있습니다.`);
  }
}

export const buildCheckoutChain = (productRepo) => {
  const head = new AuthHandler();
  head.setNext(new CartNotEmptyHandler())
      .setNext(new StockHandler(productRepo))
      .setNext(new MinAmountHandler(10000))
      .setNext(new AddressHandler());
  return head;
};
```

## 6. 폴더 구조와 코딩 규칙

패턴은 `src/patterns/` 아래 패턴명 폴더에 모아, 보고서의 ‘적용 위치’를 파일 경로로 바로 적을 수 있게 한다.

```
patternmall/
├─ src/
│  ├─ lib/firebaseConfig.js          # VITE_ 환경변수에서 설정 읽기
│  ├─ patterns/
│  │  ├─ singleton/   FirebaseClient.js (+ .test.js)
│  │  ├─ factory/     ProductCreator.js, ClothingCreator.js, ElectronicsCreator.js, BookCreator.js
│  │  ├─ decorator/   ProductItem.js, OptionDecorator.js, GiftWrap.js, Engraving.js, ExtendedWarranty.js
│  │  ├─ adapter/     PaymentGateway.js, FakePayAdapter.js, productConverter.js, orderConverter.js
│  │  ├─ observer/    Subject.js
│  │  ├─ strategy/    sort/*.js, ProductSorter.js, discount/*.js, PricingService.js
│  │  ├─ state/       OrderState.js, states/*.js
│  │  ├─ command/     CartCommand.js, CommandHistory.js
│  │  └─ chain/       ValidationHandler.js, handlers/*.js, buildCheckoutChain.js
│  ├─ domain/          products/*.js, Order.js, errors.js
│  ├─ services/
│  │  ├─ auth/AuthFacade.js
│  │  ├─ checkout/CheckoutFacade.js
│  │  └─ repositories/  ProductRepository.js, CartRepository.js, OrderRepository.js, CouponRepository.js
│  ├─ store/           AuthStore.js, CartStore.js, OrderWatcher.js
│  ├─ hooks/           useSubject.js, useAuth.js, useCart.js
│  ├─ components/      Header, ProductCard, OptionSelector, CartItemRow, OrderStatusBadge, UndoToast, RequireAuth, RequireAdmin
│  ├─ pages/           ProductList, ProductDetail, Login, Signup, Cart, Checkout, Orders, OrderDetail, admin/Orders, admin/Products
│  ├─ container.js     # 의존성 조립(Facade에 구현체 주입)
│  └─ main.jsx, App.jsx
├─ scripts/seed.js     # 샘플 데이터 입력
├─ firestore.rules
├─ deploy/nginx.conf
├─ docs/report/        # 보고서 원고, 캡처, 테스트 결과
├─ .env.example
└─ README.md
```

코딩 규칙 (AI 코딩 도구에도 이 규칙을 그대로 준다):

1. `pages/`, `components/`는 `firebase/*`를 import하지 않는다. ESLint `no-restricted-imports`로 막는다.
2. `patterns/`와 `domain/`은 React와 Firebase를 모두 import하지 않는다. 예외는 `patterns/singleton`, `patterns/adapter/*Converter.js`다.
3. 패턴 클래스 상단에 `/** @pattern <패턴명> @role <역할> */` 주석을 단다. 예: `@pattern State @role ConcreteState`. 보고서의 구조도 역할 이름과 일치시킨다.
4. 하나의 패턴을 가리키는 클래스 이름에 역할을 넣는다. Creator, Decorator, Adapter, Strategy는 접미사로, 상태는 `…State`, 명령은 `…Command`, 핸들러는 `…Handler`로 끝난다.
5. 금액은 정수(원)로만 계산하고 표시할 때만 `toLocaleString('ko-KR')`을 쓴다.
6. 에러는 `domain/errors.js`의 `ValidationError`, `PaymentError`, `IllegalTransitionError`만 던지고 UI는 `code`로 메시지를 고른다.
7. Firebase 설정값은 `.env`(`VITE_FIREBASE_API_KEY` 등)에 두고 `.env`는 커밋하지 않는다. `.env.example`만 커밋한다.
8. 커밋 메시지는 `feat(pattern-state): 주문 상태 전이 구현`처럼 패턴명을 scope로 쓴다. 보고서에서 패턴별 커밋을 근거로 들 수 있다.

## 7. 테스트·검증 계획

검증은 세 층으로 하고, 보고서의 패턴별 ‘검증 결과’에는 단위 테스트 통과 캡처 1장 + 실제 화면 캡처 1장을 넣는다. 패턴 단위 테스트는 Firebase 없이 돌아야 한다.

| 층 | 도구 | 대상 | 통과 기준 | 보고서 증빙 |
| --- | --- | --- | --- | --- |
| 단위 | Vitest | 10개 패턴 각각 (5장 ‘검증’ 항목), 패턴당 최소 3케이스 | 전부 통과, `patterns/` 커버리지 80% 이상 | `npx vitest run --coverage` 출력 캡처 |
| 통합 | Vitest + Firebase Emulator(선택) | `CheckoutFacade.placeOrder` 성공·재고 부족·결제 실패, 보안 규칙 | 실패 시 재고·주문이 변하지 않음 | 테스트 출력 |
| 수동 E2E | 브라우저 2창(고객/관리자) | 아래 시나리오 S1\~S6 | 모든 단계가 기대대로 동작 | 화면 캡처, 시연 영상 |

수동 E2E 시나리오:

1. **S1 인증** — 이메일 가입 → 로그아웃 → Google 로그인 → 새로고침 후 로그인 유지 (Facade, Observer, Singleton)
2. **S2 탐색** — 카테고리 필터, 정렬 4종 전환 (Factory Method, Adapter, Strategy)
3. **S3 옵션** — 전자제품 상세에서 선물 포장·보증 연장 선택 시 가격·설명 갱신 (Decorator)
4. **S4 장바구니** — 담기, 수량 변경, 삭제 → “실행 취소”로 복원, 헤더 배지 동기화 (Command, Observer)
5. **S5 주문** — 최소 금액 미달·배송지 누락 오류 확인 후 `SALE10` 적용해 결제 (Chain of Responsibility, Strategy, Facade, Adapter)
6. **S6 주문 상태** — 관리자가 배송 준비 → 배송 중으로 변경, 고객 창에 즉시 반영, 배송 중에는 취소 버튼 비활성 (State, Observer)

테스트 실행 명령:

```bash
npm i -D vitest @vitest/coverage-v8 @testing-library/react jsdom
npx vitest run --coverage --coverage.include=src/patterns
```

## 8. JCloud 배포 절차

JCloud에는 Vite 빌드 결과(`dist/`)만 올려 nginx로 서빙하고, 데이터와 인증은 계속 Firebase가 맡는다. 인스턴스 생성 방법, 외부 접속 포트, 포트 포워딩 규칙은 수업의 JCloud 안내를 따른다. 아래는 Ubuntu 22.04 기준이다.

1. JCloud에서 Ubuntu 인스턴스를 만들고 보안 그룹에서 SSH(22)와 HTTP(80, 또는 안내된 외부 포트)를 연다.
2. 서버에 Node.js 20, nginx, git을 설치한다.
3. 저장소를 clone하고 `.env`를 서버에서 직접 만든 뒤 빌드한다.
4. `dist/`를 `/var/www/patternmall`로 복사하고 nginx 설정을 연결한다.
5. Firebase 콘솔 → Authentication → 설정 → 승인된 도메인에 JCloud 접속 호스트를 추가한다. 빠뜨리면 Google 로그인이 `auth/unauthorized-domain`으로 실패한다.
6. 외부에서 접속해 S1\~S6을 다시 확인하고, 제출할 커밋 SHA를 `git rev-parse HEAD`로 기록한다.

```bash
# 서버에서
sudo apt update && sudo apt install -y nginx git
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash - && sudo apt install -y nodejs
git clone https://github.com/<계정>/patternmall.git && cd patternmall
cp .env.example .env && nano .env        # Firebase 설정값 입력
npm ci && npm run build
sudo mkdir -p /var/www/patternmall && sudo cp -r dist/* /var/www/patternmall/
sudo cp deploy/nginx.conf /etc/nginx/sites-available/patternmall
sudo ln -sf /etc/nginx/sites-available/patternmall /etc/nginx/sites-enabled/patternmall
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx
```

`deploy/nginx.conf`:

```nginx
server {
  listen 80;
  server_name _;
  root /var/www/patternmall;
  index index.html;

  location / {
    try_files $uri $uri/ /index.html;   # React Router 새로고침 404 방지
  }
  location /assets/ {
    expires 7d;
    add_header Cache-Control "public, immutable";
  }
}
```

재배포는 `git pull && npm ci && npm run build && sudo cp -r dist/* /var/www/patternmall/`로 끝난다. `deploy/deploy.sh`로 묶어 둔다.

제출할 로그인 정보는 채점자용 테스트 계정 2개다. 고객 계정과 관리자 계정에는 실제 개인 비밀번호를 쓰지 않는다. 관리자 계정은 채점 도중 상품이 삭제될 수 있으므로 `scripts/seed.js`로 복구할 수 있게 둔다.

미확인 사항: JCloud가 도메인 없이 IP나 포트로만 주소를 주는 경우, 그 호스트를 Firebase 승인된 도메인에 추가할 수 있는지 처음 배포 때 바로 확인한다. 안 되면 Google 로그인은 로컬 시연으로 대체하고, JCloud에서는 이메일 로그인으로 채점받는다.

## 9. 구현 순서, 시연, 보고서, 제출

패턴은 순수 로직부터 만들고 테스트로 고정한 뒤 화면에 붙인다. 이 순서를 지키면 화면이 덜 됐어도 보고서의 패턴·검증 파트는 먼저 완성된다.

구현 순서:

1. **M1 기반** — Vite + React + Router 스캐폴딩, Firebase 프로젝트 생성, `.env`, P1 Singleton, ESLint 규칙, GitHub 저장소
2. **M2 순수 패턴** — P2 Factory Method, P4 Decorator, P7 Strategy, P8 State, P9 Command, P10 Chain, P6 Subject를 테스트와 함께 작성 (Firebase 없이)
3. **M3 데이터 계층** — Repository 4종, P5 Adapter(converter, FakePay), `firestore.rules`, `scripts/seed.js`
4. **M4 인증** — P3 AuthFacade, AuthStore, 로그인·가입 화면, RequireAuth/RequireAdmin
5. **M5 쇼핑 흐름** — 상품 목록·상세, 장바구니(Command + Observer), CheckoutFacade, 내 주문
6. **M6 관리자** — 주문 관리(State), 상품 등록(Factory Method)
7. **M7 배포·검증** — JCloud 배포, S1\~S6 수동 검증, 커버리지 캡처
8. **M8 제출물** — 시연 영상, 보고서 PDF, 최종 커밋 SHA

시연 영상 대본 (목표 2분 30초, 화면 왼쪽 고객·오른쪽 관리자):

| 구간 | 화면 동작 | 자막으로 표시할 패턴 |
| --- | --- | --- |
| 0:00–0:15 | JCloud 주소 접속, Google 로그인, 헤더에 이름 표시 | Singleton, Facade, Observer |
| 0:15–0:35 | 카테고리 필터, 정렬 4종 전환 | Factory Method, Strategy |
| 0:35–0:55 | 상세에서 옵션 선택, 가격·설명 갱신 | Decorator |
| 0:55–1:20 | 담기 → 수량 변경 → 삭제 → 실행 취소, 헤더 배지 동기화 | Command, Observer |
| 1:20–1:50 | 배송지 누락 오류 → 입력 후 `SALE10` 적용 → 결제 완료 | Chain of Responsibility, Strategy, Adapter, Facade |
| 1:50–2:20 | 관리자가 배송 준비 → 배송 중, 고객 창 즉시 반영, 취소 버튼 비활성 | State, Observer |
| 2:20–2:30 | `npx vitest run` 전체 통과 화면 | 검증 |

보고서 목차:

1. 서비스 개요 — 목적, 주요 기능, 화면 캡처 3\~4장
2. 시스템 구성 — 기술 스택, 계층 구조, Firestore 데이터 모델, 보안 규칙 요약
3. 디자인 패턴 적용 (본론) — 패턴 요약표 + 패턴별 절 10개. 각 절은 적용 위치(파일 경로), 선택 이유(패턴 없이 구현할 때의 문제 → 패턴으로 해결한 점), 구조도(Mermaid 렌더링 이미지), 핵심 코드(20줄 이내), 검증 결과(테스트 캡처 + 화면 캡처)
4. 패턴 간 협력 — 주문 한 건이 Chain → Strategy → Adapter → State → Observer를 거치는 시퀀스
5. 테스트 결과 — 테스트 목록, 커버리지, S1\~S6 결과
6. 배포 — JCloud 구성, 접속 주소, 테스트 계정
7. 한계와 개선 — Mock 결제, 클라이언트 트랜잭션의 한계(Cloud Functions로 이전 가능) 등

제출 체크리스트:

- [ ] GitHub 저장소 공개(또는 채점자 초대) 및 README에 실행·배포 방법 기재
- [ ] `.env`가 커밋되지 않았는지 `git log --all -- .env`로 확인
- [ ] 최종 커밋 SHA (`git rev-parse HEAD`)가 JCloud에 배포된 버전과 같음
- [ ] JCloud 주소가 학교 밖 네트워크(휴대폰 LTE)에서도 열림
- [ ] 고객·관리자 테스트 계정으로 로그인 가능, 샘플 데이터 존재
- [ ] 시연 영상 1\~3분, 링크 공개 권한 확인
- [ ] 보고서 PDF에 10개 패턴 모두 5개 항목(위치·이유·구조도·코드·검증) 포함
- [ ] 온라인 작성란: 저장소 링크, 커밋 SHA, JCloud 주소, 로그인 정보, 영상 링크
