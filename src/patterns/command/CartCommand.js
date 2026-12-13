/**
 * Receiver(CartRepository.forUser(uid))가 제공해야 하는 메서드:
 *   add(item) → id, remove(id), restore(itemWithId), updateQuantity(id, quantity, linePrice)
 */

/**
 * 장바구니 조작을 객체로 만든다. 각 명령은 execute()와 역연산 undo()를 함께 갖고,
 * 되돌리는 데 필요한 이전 값을 스스로 저장한다.
 * @pattern Command @role Command
 */
export class CartCommand {
  constructor(cartRepo) { this.cartRepo = cartRepo; }
  label = '';
  async execute() { throw new Error('execute must be implemented'); }
  async undo() { throw new Error('undo must be implemented'); }
}

/** @pattern Command @role ConcreteCommand */
export class AddItemCommand extends CartCommand {
  constructor(cartRepo, item) {
    super(cartRepo);
    this.item = item;
    this.label = `${item.name} 담기`;
    this.addedId = null;
  }

  async execute() {
    // redo 시에는 처음 받은 id를 그대로 써서 문서를 되살린다.
    if (this.addedId) await this.cartRepo.restore({ ...this.item, id: this.addedId });
    else this.addedId = await this.cartRepo.add(this.item);
  }

  async undo() { await this.cartRepo.remove(this.addedId); }
}

/** @pattern Command @role ConcreteCommand */
export class RemoveItemCommand extends CartCommand {
  constructor(cartRepo, item) {
    super(cartRepo);
    this.item = { ...item };
    this.label = `${item.name} 삭제`;
  }

  async execute() { await this.cartRepo.remove(this.item.id); }
  async undo() { await this.cartRepo.restore(this.item); } // 같은 id로 다시 쓰기
}

/** @pattern Command @role ConcreteCommand */
export class ChangeQuantityCommand extends CartCommand {
  constructor(cartRepo, item, quantity) {
    super(cartRepo);
    if (!Number.isInteger(quantity) || quantity < 1) throw new RangeError('quantity must be a positive integer');
    this.item = item;
    this.prevQuantity = item.quantity;
    this.nextQuantity = quantity;
    this.label = `${item.name} 수량 ${item.quantity} → ${quantity}`;
  }

  async execute() { await this.#apply(this.nextQuantity); }
  async undo() { await this.#apply(this.prevQuantity); }

  #apply(quantity) {
    return this.cartRepo.updateQuantity(this.item.id, quantity, this.item.unitPrice * quantity);
  }
}
