import { useCallback, useEffect, useRef, useState } from 'react';
import { messageOf } from '../services/api';

/** Carrega dados e os atualiza sozinho (acompanhamento "em tempo real" sem WebSocket). */
export default function usePolling(loader, intervalMs = 30000) {
  const [state, setState] = useState({ data: null, error: '', loading: true });
  const loaderRef = useRef(loader);
  loaderRef.current = loader;

  const reload = useCallback(async () => {
    try {
      const data = await loaderRef.current();
      setState({ data, error: '', loading: false });
    } catch (e) {
      setState((s) => ({ ...s, error: messageOf(e), loading: false }));
    }
  }, []);

  useEffect(() => {
    reload();
    const id = setInterval(() => {
      if (!document.hidden) reload();
    }, intervalMs);
    return () => clearInterval(id);
  }, [reload, intervalMs]);

  return { ...state, reload };
}
