import { useEffect, useRef, useState } from 'react';
import { useCart } from '../hooks/useCart.js';
import s from '../styles/ui.module.css';

const VISIBLE_MS = 5000;

const messageOf = ({ lastAction, last, lastRedo }) => {
  if (lastAction === 'undo') return lastRedo && `‘${lastRedo}’ 실행 취소됨`;
  return last && `${last} 완료`;
};

/** CommandHistory를 구독해 마지막 명령을 알려주고 바로 실행 취소할 수 있게 한다. */
export default function UndoToast() {
  const { history, actions } = useCart();
  const [visible, setVisible] = useState(false);
  const lastVersion = useRef(history.version);

  useEffect(() => {
    if (history.busy || history.version === lastVersion.current) return undefined;
    lastVersion.current = history.version;
    if (!history.lastAction) { setVisible(false); return undefined; } // reset 직후
    setVisible(true);
    const timer = setTimeout(() => setVisible(false), VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [history]);

  const message = messageOf(history);
  if (!visible || !message) return null;

  return (
    <div className={s.toast} role="status">
      <span>{message}</span>
      {history.canUndo && <button type="button" onClick={() => actions.undo()}>실행 취소 <span className={s.kbd}>Ctrl+Z</span></button>}
      {history.canRedo && <button type="button" onClick={() => actions.redo()}>다시 실행 <span className={s.kbd}>Ctrl+Shift+Z</span></button>}
    </div>
  );
}
