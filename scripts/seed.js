/**
 * 샘플 데이터 입력 / 복구 스크립트 (Firebase Admin SDK — 보안 규칙을 우회한다).
 *
 *   1) Firebase 콘솔 → 프로젝트 설정 → 서비스 계정 → "새 비공개 키 생성" → serviceAccount.json 저장(커밋 금지)
 *   2) node scripts/seed.js --key ./serviceAccount.json              상품 12 · 옵션 3 · 쿠폰 3 입력
 *      node scripts/seed.js --key ./serviceAccount.json --admin a@b.c 해당 계정을 관리자로 지정
 *
 * 상품 문서 ID를 고정해 두었으므로 여러 번 실행해도 중복되지 않고, 채점 중 상품이 바뀌어도 원상 복구된다.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { cert, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';
import { productImage } from './productImages.js';

const args = process.argv.slice(2);
const arg = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
const keyPath = arg('--key') ?? process.env.GOOGLE_APPLICATION_CREDENTIALS;
if (!keyPath) {
  console.error('서비스 계정 키 경로가 필요합니다: node scripts/seed.js --key ./serviceAccount.json');
  process.exit(1);
}

initializeApp({ credential: cert(JSON.parse(readFileSync(resolve(keyPath), 'utf8'))) });
const db = getFirestore();

const daysAgo = (n) => Timestamp.fromDate(new Date(Date.now() - n * 86_400_000));

const products = [
  ['clothing-01', { name: '베이직 코튼 티셔츠', category: 'clothing', basePrice: 15900, stock: 40, salesCount: 120, attributes: { sizes: ['S', 'M', 'L', 'XL'], material: '면 100%' }, optionCodes: ['giftWrap'] }, 30],
  ['clothing-02', { name: '와이드 데님 팬츠', category: 'clothing', basePrice: 42000, stock: 25, salesCount: 64, attributes: { sizes: ['S', 'M', 'L'], material: '데님(면 98%, 스판 2%)' }, optionCodes: ['giftWrap'] }, 21],
  ['clothing-03', { name: '울 블렌드 니트', category: 'clothing', basePrice: 59000, stock: 12, salesCount: 33, attributes: { sizes: ['M', 'L'], material: '울 50%, 아크릴 50%' }, optionCodes: ['giftWrap'] }, 9],
  ['clothing-04', { name: '경량 패딩 점퍼', category: 'clothing', basePrice: 89000, stock: 8, salesCount: 18, attributes: { sizes: ['M', 'L', 'XL'], material: '나일론, 오리털 80%' }, optionCodes: ['giftWrap'] }, 2],
  ['electronics-01', { name: '노이즈캔슬링 무선 이어폰', category: 'electronics', basePrice: 129000, stock: 15, salesCount: 210, attributes: { warrantyMonths: 12, brand: 'Patternix' }, optionCodes: ['giftWrap', 'engraving', 'extendedWarranty'] }, 40],
  ['electronics-02', { name: '기계식 키보드 TKL', category: 'electronics', basePrice: 99000, stock: 20, salesCount: 95, attributes: { warrantyMonths: 12, brand: 'KeyFactory' }, optionCodes: ['giftWrap', 'engraving', 'extendedWarranty'] }, 17],
  ['electronics-03', { name: '27인치 QHD 모니터', category: 'electronics', basePrice: 329000, stock: 6, salesCount: 41, attributes: { warrantyMonths: 24, brand: 'Viewpoint' }, optionCodes: ['giftWrap', 'extendedWarranty'] }, 12],
  ['electronics-04', { name: '스마트 워치 S2', category: 'electronics', basePrice: 249000, stock: 3, salesCount: 77, attributes: { warrantyMonths: 12, brand: 'Patternix' }, optionCodes: ['giftWrap', 'engraving', 'extendedWarranty'] }, 1],
  ['book-01', { name: 'GoF의 디자인 패턴', category: 'book', basePrice: 38000, stock: 30, salesCount: 150, attributes: { author: '에릭 감마 외', isbn: '9788945072144' }, optionCodes: ['giftWrap'] }, 60],
  ['book-02', { name: '헤드 퍼스트 디자인 패턴', category: 'book', basePrice: 36000, stock: 22, salesCount: 180, attributes: { author: '에릭 프리먼 외', isbn: '9791169210195' }, optionCodes: ['giftWrap'] }, 25],
  ['book-03', { name: '리팩터링 2판', category: 'book', basePrice: 35000, stock: 18, salesCount: 88, attributes: { author: '마틴 파울러', isbn: '9791162242742' }, optionCodes: ['giftWrap'] }, 14],
  ['book-04', { name: '클린 아키텍처', category: 'book', basePrice: 29000, stock: 0, salesCount: 66, attributes: { author: '로버트 C. 마틴', isbn: '9788966262472' }, optionCodes: ['giftWrap'] }, 5],
];

const options = {
  giftWrap: { label: '선물 포장', price: 3000, categories: ['clothing', 'electronics', 'book'] },
  engraving: { label: '각인', price: 5000, categories: ['electronics'] },
  extendedWarranty: { label: '보증 연장(1년)', price: 30000, categories: ['electronics'] },
};

const nextYear = Timestamp.fromDate(new Date(Date.now() + 365 * 86_400_000));
const coupons = {
  WELCOME5000: { type: 'fixed', value: 5000, minAmount: 20000, active: true, expiresAt: nextYear },
  SALE10: { type: 'percent', value: 10, minAmount: 0, active: true, expiresAt: nextYear },
  FREESHIP: { type: 'freeShipping', value: 0, minAmount: 0, active: true, expiresAt: nextYear },
};

async function seed() {
  const batch = db.batch();
  products.forEach(([id, data, age]) => batch.set(db.doc(`products/${id}`), {
    ...data, imageUrl: productImage(id), description: `${data.name} — PatternMall 샘플 상품입니다.`, createdAt: daysAgo(age),
  }));
  Object.entries(options).forEach(([code, data]) => batch.set(db.doc(`productOptions/${code}`), data));
  Object.entries(coupons).forEach(([code, data]) => batch.set(db.doc(`coupons/${code}`), data));
  await batch.commit();
  console.log(`✔ 상품 ${products.length}개, 옵션 ${Object.keys(options).length}개, 쿠폰 ${Object.keys(coupons).length}개 입력 완료`);
}

async function promote(email) {
  const user = await getAuth().getUserByEmail(email);
  await db.doc(`users/${user.uid}`).set({ email, displayName: user.displayName ?? email.split('@')[0], role: 'admin' }, { merge: true });
  console.log(`✔ ${email} (${user.uid}) → role=admin`);
}

const adminEmail = arg('--admin');
await (adminEmail ? promote(adminEmail) : seed());
