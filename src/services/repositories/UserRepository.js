import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { FirebaseClient } from '../../patterns/singleton/FirebaseClient.js';

export class UserRepository {
  get db() { return FirebaseClient.getInstance().db; }
  #ref(uid) { return doc(this.db, 'users', uid); }

  /** users/{uid} 문서가 없으면 role=customer로 만든다. 프로필을 돌려준다. */
  async ensure({ uid, email, displayName }) {
    const ref = this.#ref(uid);
    const snap = await getDoc(ref);
    if (snap.exists()) return { uid, ...snap.data() };
    const profile = { email, displayName: displayName || email?.split('@')[0] || '고객', role: 'customer' };
    await setDoc(ref, { ...profile, createdAt: serverTimestamp() });
    return { uid, ...profile };
  }

  async updateDisplayName(uid, displayName) {
    await updateDoc(this.#ref(uid), { displayName });
  }
}
