import { addDoc, collection, deleteDoc, doc, onSnapshot, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { toDate, toTimestamp } from '../../patterns/adapter/timestampConverter.js';
import { FirebaseClient } from '../../patterns/singleton/FirebaseClient.js';

const toCartDoc = ({ productId, name, unitPrice, optionCodes = [], quantity, linePrice, imageUrl = '' }) =>
  ({ productId, name, unitPrice, optionCodes, quantity, linePrice, imageUrl });

/**
 * users/{uid}/cart. forUser(uid)가 돌려주는 객체가 Command 패턴의 Receiver다.
 */
export class CartRepository {
  get db() { return FirebaseClient.getInstance().db; }

  forUser(uid) {
    const col = collection(this.db, 'users', uid, 'cart');
    return {
      async add(item) {
        return (await addDoc(col, { ...toCartDoc(item), addedAt: serverTimestamp() })).id;
      },
      async remove(id) {
        await deleteDoc(doc(col, id));
      },
      async restore(item) {
        await setDoc(doc(col, item.id), { ...toCartDoc(item), addedAt: toTimestamp(item.addedAt) ?? serverTimestamp() });
      },
      async updateQuantity(id, quantity, linePrice) {
        await updateDoc(doc(col, id), { quantity, linePrice });
      },
      watch(onChange, onError) {
        return onSnapshot(col, (snap) => {
          const items = snap.docs.map((d) => {
            const data = d.data({ serverTimestamps: 'estimate' });
            return { id: d.id, ...data, addedAt: toDate(data.addedAt) ?? new Date() };
          });
          onChange(items.sort((a, b) => a.addedAt - b.addedAt));
        }, onError);
      },
    };
  }
}
