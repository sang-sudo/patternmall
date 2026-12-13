import { describe, expect, it, vi } from 'vitest';
import { buildCheckoutChain } from './buildCheckoutChain.js';
import { AuthHandler } from './handlers/AuthHandler.js';
import { MinAmountHandler } from './handlers/MinAmountHandler.js';
import { ValidationHandler } from './ValidationHandler.js';

const stock = { p1: { name: '티셔츠', stock: 10 }, p2: { name: '노트북', stock: 1 } };
const productRepo = () => ({ findById: vi.fn(async (id) => stock[id] ?? null) });
const user = { uid: 'u1' };
const address = { recipient: '홍길동', phone: '010-1234-5678', line1: '서울시 중구 1' };
const item = (productId, quantity, linePrice) => ({ productId, name: stock[productId]?.name ?? '?', quantity, linePrice });
const okCtx = { user, items: [item('p1', 2, 30000)], address };

describe('P10 Chain of Responsibility — 주문 전 검증', () => {
  it('비로그인이면 AuthHandler에서 멈추고 뒷 핸들러는 호출되지 않는다', async () => {
    const repo = productRepo();
    await expect(buildCheckoutChain(repo).handle({ ...okCtx, user: null })).rejects.toMatchObject({ code: 'NOT_SIGNED_IN' });
    expect(repo.findById).not.toHaveBeenCalled();
  });

  it('재고 부족 시 OUT_OF_STOCK과 상품명을 알려준다', async () => {
    const ctx = { ...okCtx, items: [item('p2', 1, 900000), item('p2', 1, 900000)] }; // 같은 상품 두 줄 → 합산 2개
    await expect(buildCheckoutChain(productRepo()).handle(ctx))
      .rejects.toMatchObject({ code: 'OUT_OF_STOCK', details: { name: '노트북', stock: 1 } });
  });

  it('빈 장바구니, 최소 금액 미달, 배송지 누락을 각각 잡는다', async () => {
    const chain = buildCheckoutChain(productRepo());
    await expect(chain.handle({ ...okCtx, items: [] })).rejects.toMatchObject({ code: 'EMPTY_CART' });
    await expect(chain.handle({ ...okCtx, items: [item('p1', 1, 9000)] })).rejects.toMatchObject({ code: 'MIN_AMOUNT' });
    await expect(chain.handle({ ...okCtx, address: { ...address, line1: ' ' } }))
      .rejects.toMatchObject({ code: 'ADDRESS_REQUIRED', details: { missing: ['주소'] } });
    await expect(chain.handle({ ...okCtx, address: { ...address, phone: '12' } })).rejects.toMatchObject({ code: 'INVALID_PHONE' });
  });

  it('모든 조건을 통과하면 true로 resolve된다', async () => {
    await expect(buildCheckoutChain(productRepo()).handle(okCtx)).resolves.toBe(true);
  });

  it('setNext는 연결한 핸들러를 돌려주고, 순서대로 check가 호출된다', async () => {
    const calls = [];
    class Spy extends ValidationHandler {
      constructor(name) { super(); this.name = name; }
      async check() { calls.push(this.name); }
    }
    const a = new Spy('a');
    const c = new Spy('c');
    expect(a.setNext(new Spy('b')).setNext(c)).toBe(c);
    await a.handle({});
    expect(calls).toEqual(['a', 'b', 'c']);
  });

  it('핸들러 하나만 단독으로도 쓸 수 있다', async () => {
    await expect(new MinAmountHandler(5000).handle({ items: [item('p1', 1, 5000)] })).resolves.toBe(true);
    await expect(new AuthHandler().handle({ user })).resolves.toBe(true);
  });
});
