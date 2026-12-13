import { authStore } from '../container.js';
import { useSubject } from './useSubject.js';

/** { status: 'loading' | 'ready', user: {uid, email, displayName, role} | null, isAdmin } */
export const useAuth = () => {
  const state = useSubject(authStore);
  return { ...state, isAdmin: state.user?.role === 'admin' };
};
