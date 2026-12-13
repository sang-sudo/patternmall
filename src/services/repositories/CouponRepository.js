import { doc, getDoc } from 'firebase/firestore';
import { couponConverter } from '../../patterns/adapter/productConverter.js';
import { FirebaseClient } from '../../patterns/singleton/FirebaseClient.js';

export class CouponRepository {
  get db() { return FirebaseClient.getInstance().db; }

  /** 활성 상태이고 만료되지 않은 쿠폰만 돌려준다. 없으면 null. */
  async findActive(code, now = new Date()) {
    const snap = await getDoc(doc(this.db, 'coupons', code).withConverter(couponConverter));
    if (!snap.exists()) return null;
    const coupon = snap.data();
    if (!coupon.active) return null;
    if (coupon.expiresAt && coupon.expiresAt < now) return null;
    return coupon;
  }
}
