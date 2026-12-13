import { Timestamp } from 'firebase/firestore';

/**
 * Firestore Timestamp ↔ JS Date. 앱 안에서는 Date만 쓴다.
 * @pattern Adapter @role Adapter
 */
export const toDate = (value) => {
  if (value instanceof Date) return value;
  if (value && typeof value.toDate === 'function') return value.toDate();
  if (typeof value === 'number' || typeof value === 'string') return new Date(value);
  return null; // serverTimestamp()가 아직 확정되지 않은 로컬 스냅샷 등
};

export const toTimestamp = (value) => {
  if (!value) return null;
  if (value instanceof Timestamp) return value;
  return Timestamp.fromDate(value instanceof Date ? value : new Date(value));
};
