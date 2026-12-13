import { ValidationError } from '../../domain/errors.js';
import { AddItemCommand, ChangeQuantityCommand, RemoveItemCommand } from '../../patterns/command/CartCommand.js';

const sameOptions = (a = [], b = []) => a.length === b.length && [...a].sort().join() === [...b].sort().join();

/**
 * 장바구니 조작을 Command 객체로 만들어 CommandHistory(Invoker)로 실행한다.
 * Receiver는 로그인한 사용자의 CartRepository.forUser(uid).
 */
export class CartService {
  constructor({ cartRepo, cartStore, history, authStore }) {
    Object.assign(this, { cartRepo, cartStore, history, authStore });
  }

  #receiver() {
    const uid = this.authStore.getSnapshot().user?.uid;
    if (!uid) throw new ValidationError('NOT_SIGNED_IN', '로그인이 필요합니다.');
    return this.cartRepo.forUser(uid);
  }

  /**
   * @param product   Product 도메인 객체
   * @param decorated Decorator로 옵션을 감싼 ProductItem
   */
  addItem(product, decorated, quantity = 1) {
    const receiver = this.#receiver();
    const name = decorated.getDescription();
    const optionCodes = decorated.getOptionCodes();
    const existing = this.cartStore.getItems()
      .find((i) => i.productId === product.id && i.name === name && sameOptions(i.optionCodes, optionCodes));
    if (existing) return this.history.run(new ChangeQuantityCommand(receiver, existing, existing.quantity + quantity));

    const unitPrice = decorated.getPrice();
    return this.history.run(new AddItemCommand(receiver, {
      productId: product.id, name, unitPrice, optionCodes, quantity, linePrice: unitPrice * quantity, imageUrl: product.imageUrl,
    }));
  }

  changeQuantity(item, quantity) {
    if (quantity === item.quantity) return Promise.resolve();
    return this.history.run(new ChangeQuantityCommand(this.#receiver(), item, quantity));
  }

  remove(item) {
    return this.history.run(new RemoveItemCommand(this.#receiver(), item));
  }

  undo() { return this.history.undo(); }
  redo() { return this.history.redo(); }
}
