import { useEffect, useState } from 'react';
import { orderService } from '../container.js';
import { useSubject } from './useSubject.js';

/**
 * scope: 'mine' (uid) | 'all' (관리자) | 'one' (orderId)
 * @returns {{status, orders, error}}
 */
export const useOrders = (scope, key) => {
  const [watcher] = useState(() => orderService.createWatcher());
  useEffect(() => {
    if (scope !== 'all' && !key) return undefined;
    if (scope === 'mine') return watcher.watchMine(key);
    if (scope === 'one') return watcher.watchOne(key);
    return watcher.watchAll();
  }, [watcher, scope, key]);
  return useSubject(watcher);
};
