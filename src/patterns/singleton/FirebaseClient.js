import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { firebaseConfig } from '../../lib/firebaseConfig.js';

/**
 * Firebase 앱·Auth·Firestore를 애플리케이션 전체에서 한 번만 초기화한다.
 * @pattern Singleton @role Singleton
 */
export class FirebaseClient {
  static #instance = null;
  static #creating = false;

  constructor() {
    if (!FirebaseClient.#creating) throw new Error('Use FirebaseClient.getInstance()');
    // Vite HMR로 모듈이 다시 평가돼도 이미 만든 앱을 재사용해 app/duplicate-app 오류를 막는다.
    this.app = getApps().length ? getApp() : initializeApp(firebaseConfig);
    this.auth = getAuth(this.app);
    this.db = getFirestore(this.app);
  }

  static getInstance() {
    if (!FirebaseClient.#instance) {
      FirebaseClient.#creating = true;
      try {
        FirebaseClient.#instance = new FirebaseClient();
      } finally {
        FirebaseClient.#creating = false;
      }
    }
    return FirebaseClient.#instance;
  }
}
