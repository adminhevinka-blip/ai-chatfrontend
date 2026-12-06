import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { AICall } from '../lib/aiCall';

let toastSeq = 0;

// The tab's call manager, its snapshot and toasts.
export function useAICall(user) {
  const [toasts, setToasts] = useState([]);
  const timers = useRef(new Map());

  const dismissToast = useCallback((id) => {
    clearTimeout(timers.current.get(id));
    timers.current.delete(id);
    setToasts((ts) => ts.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (kind, text) => {
      const id = ++toastSeq;
      setToasts((ts) => [...ts.slice(-3), { id, kind, text }]);
      timers.current.set(id, setTimeout(() => dismissToast(id), kind === 'error' ? 7000 : 4500));
    },
    [dismissToast],
  );

  const [manager] = useState(() => new AICall({ user, notify }));

  useEffect(() => {
    // Closing or reloading the tab ends the call (and its session on ai-chatbot).
    const leave = () => manager.hangup();
    window.addEventListener('pagehide', leave);
    const t = timers.current;
    return () => {
      window.removeEventListener('pagehide', leave);
      t.forEach(clearTimeout);
      manager.dispose();
    };
  }, [manager]);

  const snapshot = useSyncExternalStore(manager.subscribe, manager.getSnapshot);
  return { manager, snapshot, toasts, dismissToast };
}
