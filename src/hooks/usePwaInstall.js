import { useCallback, useEffect, useState } from 'react';

/**
 * Verifica se a aplicação já está rodando instalada em modo standalone (PWA).
 */
function verificarModoInstalado() {
  if (typeof window === 'undefined') return false;
  const standaloneMedia =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(display-mode: standalone)').matches;
  const standaloneIos = window.navigator?.standalone === true;
  return Boolean(standaloneMedia || standaloneIos);
}

/**
 * Verifica se o dispositivo atual utiliza Safari/iOS sem suporte ao prompt nativo.
 */
function verificarDispositivoIos() {
  if (typeof navigator === 'undefined') return false;
  const agente = navigator.userAgent || '';
  return /iPad|iPhone|iPod/.test(agente) && !window.MSStream;
}

/**
 * Gerencia o evento beforeinstallprompt e o estado de instalação do PWA.
 */
export function usePwaInstall() {
  const [eventoInstalacao, setEventoInstalacao] = useState(null);
  const [jaInstalado, setJaInstalado] = useState(verificarModoInstalado);
  const [ehIos] = useState(verificarDispositivoIos);
  const [instalando, setInstalando] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    /** Captura o evento nativo de instalação para acionamento via botão da interface. */
    const handleBeforeInstallPrompt = (event) => {
      event.preventDefault();
      setEventoInstalacao(event);
    };

    /** Atualiza o estado assim que o usuário conclui a instalação do PWA. */
    const handleAppInstalled = () => {
      setEventoInstalacao(null);
      setJaInstalado(true);
    };

    const mediaQuery =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(display-mode: standalone)')
        : null;

    /** Atualiza o estado caso o modo de exibição mude para standalone. */
    const handleDisplayModeChange = (event) => {
      if (event.matches) {
        setJaInstalado(true);
      }
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    mediaQuery?.addEventListener?.('change', handleDisplayModeChange);

    return () => {
      window.removeEventListener(
        'beforeinstallprompt',
        handleBeforeInstallPrompt
      );
      window.removeEventListener('appinstalled', handleAppInstalled);
      mediaQuery?.removeEventListener?.('change', handleDisplayModeChange);
    };
  }, []);

  /** Dispara o prompt nativo de instalação do navegador quando disponível. */
  const instalarPwa = useCallback(async () => {
    if (!eventoInstalacao) return { status: 'indisponivel' };

    setInstalando(true);
    try {
      await eventoInstalacao.prompt();
      const escolha = await eventoInstalacao.userChoice;
      if (escolha?.outcome === 'accepted') {
        setEventoInstalacao(null);
        return { status: 'aceito' };
      }
      return { status: 'recusado' };
    } finally {
      setInstalando(false);
    }
  }, [eventoInstalacao]);

  return {
    podeInstalar: Boolean(eventoInstalacao) && !jaInstalado,
    jaInstalado,
    ehIos,
    instalando,
    instalarPwa,
  };
}
