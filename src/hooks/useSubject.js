import { useCallback, useSyncExternalStore } from 'react';

/** 직접 만든 Observer Subject를 React 상태로 연결한다. */
export const useSubject = (subject) => {
  const subscribe = useCallback((onChange) => subject.subscribe(onChange), [subject]);
  const getSnapshot = useCallback(() => subject.getSnapshot(), [subject]);
  return useSyncExternalStore(subscribe, getSnapshot);
};
