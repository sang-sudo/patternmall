import { readFileSync } from 'node:fs';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { collection, deleteDoc, doc, getDoc, getDocs, query, setDoc, updateDoc, where } from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

// 실제 firestore.rules 파일을 에뮬레이터에 올려 사용자별 허용·거절을 확인한다.
let env;
const guest = () => env.unauthenticatedContext().firestore();
const as = (uid) => env.authenticatedContext(uid).firestore();

const order = (userId, status = 'PAID') => ({ userId, status, total: 10000, statusHistory: [], updatedAt: 1 });
/** 규칙을 끄고 저장된 값을 읽어, 거절된 요청이 데이터를 바꾸지 않았는지 본다. */
const stored = async (path) => {
  let data;
  await env.withSecurityRulesDisabled(async (ctx) => { data = (await getDoc(doc(ctx.firestore(), path))).data(); });
  return data;
};

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-patternmall',
    firestore: { rules: readFileSync('firestore.rules', 'utf8') },
  });
});
afterAll(() => env?.cleanup());

beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, 'users/alice'), { role: 'customer', displayName: 'A' });
    await setDoc(doc(db, 'users/bob'), { role: 'customer', displayName: 'B' });
    await setDoc(doc(db, 'users/admin'), { role: 'admin', displayName: '관리자' });
    await setDoc(doc(db, 'users/alice/cart/item1'), { productId: 'p1', quantity: 1 });
    await setDoc(doc(db, 'products/p1'), { name: '상품', basePrice: 10000, stock: 5, salesCount: 0 });
    await setDoc(doc(db, 'coupons/SALE10'), { type: 'percent', value: 10 });
    await setDoc(doc(db, 'orders/o1'), order('alice'));
    await setDoc(doc(db, 'orders/shipped'), order('alice', 'SHIPPED'));
  });
});

describe('비로그인', () => {
  it('상품은 읽을 수 있다', () => assertSucceeds(getDoc(doc(guest(), 'products/p1'))));
  it('주문, 장바구니, 쿠폰은 읽을 수 없다', async () => {
    await assertFails(getDoc(doc(guest(), 'orders/o1')));
    await assertFails(getDoc(doc(guest(), 'users/alice/cart/item1')));
    await assertFails(getDoc(doc(guest(), 'coupons/SALE10')));
  });
  it('상품 재고를 바꿀 수 없다', () => assertFails(updateDoc(doc(guest(), 'products/p1'), { stock: 0 })));
});

describe('본인', () => {
  it('자기 주문 목록과 장바구니를 읽고, 장바구니를 수정·삭제할 수 있다', async () => {
    await assertSucceeds(getDocs(query(collection(as('alice'), 'orders'), where('userId', '==', 'alice'))));
    await assertSucceeds(updateDoc(doc(as('alice'), 'users/alice/cart/item1'), { quantity: 2 }));
    await assertSucceeds(deleteDoc(doc(as('alice'), 'users/alice/cart/item1')));
  });
  it('결제 완료 주문은 취소할 수 있지만 배송 중 주문은 취소할 수 없다', async () => {
    await assertSucceeds(updateDoc(doc(as('alice'), 'orders/o1'), { status: 'CANCELLED' }));
    await assertFails(updateDoc(doc(as('alice'), 'orders/shipped'), { status: 'CANCELLED' }));
  });
  it('자기 역할을 관리자로 바꿀 수 없다', () => assertFails(updateDoc(doc(as('alice'), 'users/alice'), { role: 'admin' })));
  it('주문 금액을 바꿀 수 없다', () => assertFails(updateDoc(doc(as('alice'), 'orders/o1'), { status: 'CANCELLED', total: 1 })));
});

describe('다른 사용자', () => {
  it('남의 주문과 장바구니를 읽을 수 없다', async () => {
    await assertFails(getDoc(doc(as('bob'), 'orders/o1')));
    await assertFails(getDoc(doc(as('bob'), 'users/alice/cart/item1')));
  });
  it('남의 주문을 취소할 수 없고 기존 데이터가 유지된다', async () => {
    await assertFails(updateDoc(doc(as('bob'), 'orders/o1'), { status: 'CANCELLED' }));
    expect((await stored('orders/o1')).status).toBe('PAID');
  });
  it('남의 장바구니를 수정·삭제할 수 없고 기존 데이터가 유지된다', async () => {
    await assertFails(updateDoc(doc(as('bob'), 'users/alice/cart/item1'), { quantity: 99 }));
    await assertFails(deleteDoc(doc(as('bob'), 'users/alice/cart/item1')));
    expect((await stored('users/alice/cart/item1')).quantity).toBe(1);
  });
  it('남의 이름으로 주문을 만들 수 없다', () => assertFails(setDoc(doc(as('bob'), 'orders/new'), order('alice'))));
  it('상품 가격을 바꿀 수 없다', () => assertFails(updateDoc(doc(as('bob'), 'products/p1'), { basePrice: 1 })));
});

describe('관리자', () => {
  it('허용된 순서로만 주문 상태를 바꿀 수 있다', async () => {
    await assertFails(updateDoc(doc(as('admin'), 'orders/o1'), { status: 'DELIVERED' }));
    await assertSucceeds(updateDoc(doc(as('admin'), 'orders/o1'), { status: 'PREPARING' }));
  });
  it('상품을 등록할 수 있고 고객은 할 수 없다', async () => {
    await assertSucceeds(setDoc(doc(as('admin'), 'products/p2'), { name: '새 상품', stock: 1 }));
    await assertFails(setDoc(doc(as('alice'), 'products/p3'), { name: '가짜', stock: 1 }));
  });
});
