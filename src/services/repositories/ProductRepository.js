import { addDoc, collection, doc, getDoc, getDocs, onSnapshot, setDoc } from 'firebase/firestore';
import { optionConverter, productConverter } from '../../patterns/adapter/productConverter.js';
import { FirebaseClient } from '../../patterns/singleton/FirebaseClient.js';

// 형식이 깨진 문서 하나 때문에 목록 전체가 실패하지 않게 건너뛴다.
const safeData = (docs) => docs.flatMap((d) => {
  try {
    return [d.data()];
  } catch (error) {
    console.warn(`[ProductRepository] 상품 문서 ${d.id}를 건너뜁니다:`, error.message);
    return [];
  }
});

export class ProductRepository {
  get db() { return FirebaseClient.getInstance().db; }
  #col() { return collection(this.db, 'products').withConverter(productConverter); }

  async list() {
    return safeData((await getDocs(this.#col())).docs);
  }

  /** 재고·판매량 변화를 실시간으로 받는다. @returns unsubscribe */
  watchAll(onChange, onError) {
    return onSnapshot(this.#col(), (snap) => onChange(safeData(snap.docs)), onError);
  }

  async findById(id) {
    const snap = await getDoc(doc(this.#col(), id));
    return snap.exists() ? snap.data() : null;
  }

  /** @returns {{[code]: {code, label, price, categories}}} */
  async listOptions() {
    const snap = await getDocs(collection(this.db, 'productOptions').withConverter(optionConverter));
    return Object.fromEntries(snap.docs.map((d) => [d.id, d.data()]));
  }

  /** 관리자 전용(보안 규칙). product는 Factory Method로 만든 검증된 도메인 객체. */
  async save(product) {
    if (product.id) {
      await setDoc(doc(this.#col(), product.id), product);
      return product.id;
    }
    return (await addDoc(this.#col(), product)).id;
  }
}
