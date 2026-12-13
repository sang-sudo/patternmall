import { Subject } from '../patterns/observer/Subject.js';

/**
 * 로그인 상태. Header, RequireAuth, 결제 화면 등이 동시에 구독한다.
 * @pattern Observer @role ConcreteSubject
 */
export class AuthStore extends Subject {
  #state = { status: 'loading', user: null, error: null };

  constructor(authFacade) {
    super();
    this.authFacade = authFacade;
  }

  connect() {
    return this.authFacade.onAuthChanged(
      (user) => this.#set({ status: 'ready', user, error: null }),
      (error) => this.#set({ status: 'ready', user: null, error }),
    );
  }

  getSnapshot() { return this.#state; }
  get user() { return this.#state.user; }
  get isAdmin() { return this.#state.user?.role === 'admin'; }

  #set(state) {
    this.#state = state;
    this.notify();
  }
}
