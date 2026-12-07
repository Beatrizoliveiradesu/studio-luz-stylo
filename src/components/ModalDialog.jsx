import { useEffect } from 'react';
import { IconX } from './Icons';

/**
 * Modal base reutilizável no tema preto e dourado.
 */
export function ModalDialog({
  aberto,
  titulo,
  subtitulo,
  onFechar,
  children,
  larguraMaxima = 'max-w-lg',
}) {
  useEffect(() => {
    if (!aberto) return undefined;

    /** Fecha o modal quando a usuária pressiona a tecla Escape. */
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onFechar();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [aberto, onFechar]);

  if (!aberto) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={titulo}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onFechar();
        }
      }}
    >
      <div
        className={`w-full ${larguraMaxima} max-h-[90vh] overflow-y-auto rounded-2xl border border-salon-gold/45 bg-salon-surface shadow-2xl shadow-black`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-salon-border px-6 py-4">
          <div>
            <h3 className="font-display text-xl font-bold text-salon-gold-light">
              {titulo}
            </h3>
            {subtitulo ? (
              <p className="mt-0.5 text-xs text-salon-muted">{subtitulo}</p>
            ) : null}
          </div>

          <button
            type="button"
            onClick={onFechar}
            aria-label="Fechar janela"
            className="rounded-lg border border-salon-border bg-salon-black/70 p-1.5 text-salon-muted transition hover:border-salon-gold/40 hover:text-salon-ivory"
          >
            <IconX className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}
