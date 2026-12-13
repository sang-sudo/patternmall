import {
  GoogleAuthProvider, createUserWithEmailAndPassword, onAuthStateChanged,
  signInWithEmailAndPassword, signInWithPopup, signOut, updateProfile,
} from 'firebase/auth';
import { ValidationError } from '../../domain/errors.js';
import { FirebaseClient } from '../../patterns/singleton/FirebaseClient.js';

// Firebase 에러를 앱 에러(ValidationError)로 바꿔 UI가 code로 메시지를 고르게 한다.
const guard = async (task) => {
  try {
    return await task();
  } catch (error) {
    if (error instanceof ValidationError) throw error;
    throw new ValidationError(error.code ?? 'AUTH_ERROR', error.message);
  }
};

const requireFields = (fields) => {
  const missing = Object.entries(fields).filter(([, v]) => !String(v ?? '').trim()).map(([k]) => k);
  if (missing.length) throw new ValidationError('AUTH_FIELDS_REQUIRED', '필수 항목을 입력해 주세요.', { missing });
};

/**
 * 인증 하위 시스템(Firebase Auth, updateProfile, users 문서)을 메서드 하나씩으로 묶는다.
 * UI는 authFacade.signUp() / signIn() / signInWithGoogle() / signOut()만 안다.
 * @pattern Facade @role Facade
 */
export class AuthFacade {
  #listeners = new Set();
  #unsubscribeAuth = null;
  #current = undefined; // undefined = 아직 모름, null = 비로그인

  constructor({ users, client = null }) {
    this.users = users;
    this.client = client;
  }

  get auth() { return (this.client ?? FirebaseClient.getInstance()).auth; }

  async signUp({ email, password, displayName }) {
    requireFields({ email, password, displayName });
    return guard(async () => {
      const { user } = await createUserWithEmailAndPassword(this.auth, email.trim(), password);
      await updateProfile(user, { displayName: displayName.trim() });
      const profile = await this.users.ensure({ uid: user.uid, email: user.email, displayName: displayName.trim() });
      if (profile.displayName !== displayName.trim()) await this.users.updateDisplayName(user.uid, displayName.trim());
      return this.#emit({ ...profile, displayName: displayName.trim() });
    });
  }

  async signIn({ email, password }) {
    requireFields({ email, password });
    return guard(async () => {
      const { user } = await signInWithEmailAndPassword(this.auth, email.trim(), password);
      return this.#emit(await this.#profileOf(user));
    });
  }

  async signInWithGoogle() {
    return guard(async () => {
      const { user } = await signInWithPopup(this.auth, new GoogleAuthProvider());
      return this.#emit(await this.#profileOf(user));
    });
  }

  async signOut() {
    await guard(() => signOut(this.auth));
  }

  /** 로그인 상태 변화를 구독한다. 새로고침 후에도 Firebase가 세션을 복원해 알려준다. */
  onAuthChanged(listener, onError) {
    this.#listeners.add(listener);
    if (this.#current !== undefined) listener(this.#current);
    if (!this.#unsubscribeAuth) {
      this.#unsubscribeAuth = onAuthStateChanged(this.auth, async (fbUser) => {
        try {
          this.#emit(fbUser ? await this.#profileOf(fbUser) : null);
        } catch (error) {
          onError?.(error);
        }
      }, onError);
    }
    return () => this.#listeners.delete(listener);
  }

  async #profileOf(fbUser) {
    const doc = await this.users.ensure({ uid: fbUser.uid, email: fbUser.email, displayName: fbUser.displayName });
    return {
      uid: fbUser.uid,
      email: fbUser.email,
      displayName: fbUser.displayName || doc.displayName,
      role: doc.role ?? 'customer',
    };
  }

  #emit(profile) {
    this.#current = profile;
    this.#listeners.forEach((l) => l(profile));
    return profile;
  }
}
