import { useEffect } from 'react';
import { cartHistory, cartService, cartStore } from '../container.js';
import { sumLinePrice } from '../domain/constants.js';
import { useSubject } from './useSubject.js';

/** 장바구니 상태(CartStore)와 되돌리기 상태(CommandHistory)를 함께 구독한다. */
export const useCart = () => {
  const items = useSubject(cartStore);
  const history = useSubject(cartHistory);
  return {
    items,
    count: items.reduce((n, i) => n + i.quantity, 0),
    subtotal: sumLinePrice(items),
    history,
    actions: cartService,
  };
};

const isTyping = (el) => el && (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName));

/** Ctrl+Z = 실행 취소, Ctrl+Shift+Z / Ctrl+Y = 다시 실행 (입력 중에는 브라우저 기본 동작 유지) */
export const useUndoShortcuts = (enabled) => {
  useEffect(() => {
    if (!enabled) return undefined;
    const onKey = (e) => {
      if (!(e.ctrlKey || e.metaKey) || isTyping(document.activeElement)) return;
      const key = e.key.toLowerCase();
      if (key === 'z' && !e.shiftKey) { e.preventDefault(); cartService.undo(); }
      else if ((key === 'z' && e.shiftKey) || key === 'y') { e.preventDefault(); cartService.redo(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [enabled]);
};
