import { describe, expect, it, vi } from 'vitest';
import { AddItemCommand, ChangeQuantityCommand, RemoveItemCommand } from './CartCommand.js';
import { CommandHistory, MAX_HISTORY } from './CommandHistory.js';

/** Firestore 없이 쓰는 메모리 Receiver */
class MemoryCartRepository {
  items = new Map();
  #seq = 0;
  async add(item) { const id = `c${++this.#seq}`; this.items.set(id, { ...item, id }); return id; }
  async remove(id) { this.items.delete(id); }
  async restore(item) { this.items.set(item.id, { ...item }); }
  async updateQuantity(id, quantity, linePrice) { Object.assign(this.items.get(id), { quantity, linePrice }); }
  list() { return [...this.items.values()]; }
}

const tee = { productId: 'p1', name: '티셔츠', unitPrice: 15000, quantity: 1, linePrice: 15000, optionCodes: [] };

describe('P9 Command — 장바구니 실행 취소/다시 실행', () => {
  it('담기 → 수량 3 → 삭제 후 undo 3회면 빈 장바구니, redo 1회면 다시 1개', async () => {
    const repo = new MemoryCartRepository();
    const history = new CommandHistory();

    await history.run(new AddItemCommand(repo, tee));
    const added = repo.list()[0];
    await history.run(new ChangeQuantityCommand(repo, added, 3));
    expect(repo.list()[0]).toMatchObject({ quantity: 3, linePrice: 45000 });
    await history.run(new RemoveItemCommand(repo, repo.list()[0]));
    expect(repo.list()).toHaveLength(0);

    await history.undo(); // 삭제 취소
    expect(repo.list()[0]).toMatchObject({ id: added.id, quantity: 3 });
    await history.undo(); // 수량 변경 취소
    expect(repo.list()[0].quantity).toBe(1);
    await history.undo(); // 담기 취소
    expect(repo.list()).toHaveLength(0);

    await history.redo();
    expect(repo.list()).toHaveLength(1);
    expect(repo.list()[0].id).toBe(added.id);
  });

  it('새 명령을 실행하면 redo 스택이 비워진다', async () => {
    const repo = new MemoryCartRepository();
    const history = new CommandHistory();
    await history.run(new AddItemCommand(repo, tee));
    await history.undo();
    expect(history.getSnapshot().canRedo).toBe(true);
    await history.run(new AddItemCommand(repo, { ...tee, name: '청바지' }));
    expect(history.getSnapshot()).toMatchObject({ canRedo: false, canUndo: true, last: '청바지 담기' });
  });

  it(`undo 스택은 최대 ${MAX_HISTORY}개까지만 유지한다`, async () => {
    const repo = new MemoryCartRepository();
    const history = new CommandHistory();
    for (let i = 0; i < MAX_HISTORY + 5; i += 1) await history.run(new AddItemCommand(repo, tee));
    for (let i = 0; i < MAX_HISTORY + 5; i += 1) await history.undo();
    expect(repo.list()).toHaveLength(5);
  });

  it('스택이 바뀔 때마다 Observer에게 알리고, 비어 있으면 undo는 아무것도 하지 않는다', async () => {
    const history = new CommandHistory();
    const observer = vi.fn();
    history.subscribe(observer);
    await history.undo();
    expect(history.getSnapshot().canUndo).toBe(false);
    await history.run(new AddItemCommand(new MemoryCartRepository(), tee));
    expect(observer).toHaveBeenCalled();
    expect(observer).toHaveBeenLastCalledWith(expect.objectContaining({ canUndo: true, last: '티셔츠 담기' }));
  });

  it('수량은 1 이상의 정수만 허용한다', () => {
    expect(() => new ChangeQuantityCommand(new MemoryCartRepository(), { ...tee, id: 'x' }, 0)).toThrow(RangeError);
  });

  it('reset()은 두 스택을 모두 비운다', async () => {
    const history = new CommandHistory();
    await history.run(new AddItemCommand(new MemoryCartRepository(), tee));
    history.reset();
    expect(history.getSnapshot()).toMatchObject({ canUndo: false, canRedo: false, last: null });
  });
});
