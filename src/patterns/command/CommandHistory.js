import { Subject } from '../observer/Subject.js';

export const MAX_HISTORY = 20;

/**
 * 명령을 실행하고 undo/redo 스택을 관리한다. 스택이 바뀌면 Observer들에게 알린다.
 * @pattern Command @role Invoker
 */
export class CommandHistory extends Subject {
  #undo = [];
  #redo = [];
  #busy = false;
  #lastAction = null; // 'run' | 'undo' | 'redo'
  #snapshot = { canUndo: false, canRedo: false, last: null, lastRedo: null, lastAction: null, busy: false, version: 0 };

  async run(command) {
    return this.#exclusive('run', async () => {
      await command.execute();
      this.#undo.push(command);
      if (this.#undo.length > MAX_HISTORY) this.#undo.shift();
      this.#redo = [];
    });
  }

  async undo() {
    return this.#exclusive('undo', async () => {
      const command = this.#undo.at(-1);
      if (!command) return;
      await command.undo();
      this.#redo.push(this.#undo.pop());
    });
  }

  async redo() {
    return this.#exclusive('redo', async () => {
      const command = this.#redo.at(-1);
      if (!command) return;
      await command.execute();
      this.#undo.push(this.#redo.pop());
    });
  }

  /** 주문 완료나 로그아웃처럼 되돌릴 대상이 사라졌을 때 비운다. */
  reset() {
    this.#undo = [];
    this.#redo = [];
    this.#lastAction = null;
    this.#refresh();
  }

  getSnapshot() { return this.#snapshot; }

  // 연속 클릭으로 Firestore 쓰기가 겹치지 않게 한 번에 하나씩 실행한다.
  async #exclusive(kind, task) {
    if (this.#busy) return;
    this.#busy = true;
    this.#refresh();
    try {
      await task();
      this.#lastAction = kind;
    } finally {
      this.#busy = false;
      this.#refresh();
    }
  }

  #refresh() {
    this.#snapshot = {
      canUndo: this.#undo.length > 0 && !this.#busy,
      canRedo: this.#redo.length > 0 && !this.#busy,
      last: this.#undo.at(-1)?.label ?? null,
      lastRedo: this.#redo.at(-1)?.label ?? null,
      lastAction: this.#lastAction,
      busy: this.#busy,
      version: this.#snapshot.version + 1,
    };
    this.notify();
  }
}
