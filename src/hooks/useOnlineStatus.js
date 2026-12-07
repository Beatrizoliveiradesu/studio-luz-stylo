import { useEffect, useState } from 'react';

/**
 * Monitora o estado de conectividade do navegador para recursos PWA offline/online.
 */
export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    /** Atualiza o estado quando o navegador recupera a conexão. */
    const handleOnline = () => setIsOnline(true);
    /** Atualiza o estado quando o navegador entra em modo offline. */
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}
