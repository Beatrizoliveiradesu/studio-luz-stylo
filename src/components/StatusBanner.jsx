import { useDatabaseConfig } from '../hooks';

/**
 * Faixa compartilhada de aviso para erros, confirmações e Modo Demonstração.
 */
export function StatusBanner({
  erro,
  sucesso,
  onTentarNovamente,
  onFecharErro,
  onFecharSucesso,
}) {
  const { isConfigured } = useDatabaseConfig();

  return (
    <div className="space-y-3">
      {erro ? (
        <div
          role="alert"
          className="flex flex-col justify-between gap-3 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200 sm:flex-row sm:items-center"
        >
          <span>{erro}</span>
          <div className="flex items-center gap-2 shrink-0">
            {onTentarNovamente ? (
              <button
                type="button"
                onClick={onTentarNovamente}
                className="rounded-lg border border-rose-400/40 bg-rose-500/20 px-3 py-1.5 text-xs font-semibold text-rose-100 transition hover:bg-rose-500/30"
              >
                Tentar novamente
              </button>
            ) : null}
            {onFecharErro ? (
              <button
                type="button"
                onClick={onFecharErro}
                className="rounded-lg border border-rose-400/30 px-2.5 py-1.5 text-xs text-rose-200 hover:bg-rose-500/20"
              >
                Fechar
              </button>
            ) : null}
          </div>
        </div>
      ) : null}

      {sucesso ? (
        <div
          role="status"
          className="flex flex-col justify-between gap-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200 sm:flex-row sm:items-center"
        >
          <span>{sucesso}</span>
          {onFecharSucesso ? (
            <button
              type="button"
              onClick={onFecharSucesso}
              className="shrink-0 rounded-lg border border-emerald-400/30 px-2.5 py-1 text-xs text-emerald-200 hover:bg-emerald-500/20"
            >
              Fechar
            </button>
          ) : null}
        </div>
      ) : null}

      {!erro && !isConfigured ? (
        <div className="rounded-xl border border-salon-gold/35 bg-salon-gold/10 px-4 py-3 text-xs text-salon-gold-light">
          <strong className="font-semibold">Modo Demonstração ativo:</strong>{' '}
          suas alterações são salvas localmente neste navegador. Para persistir
          no Supabase, configure{' '}
          <code className="rounded bg-salon-black/60 px-1.5 py-0.5 text-salon-ivory">
            VITE_SUPABASE_URL
          </code>{' '}
          e{' '}
          <code className="rounded bg-salon-black/60 px-1.5 py-0.5 text-salon-ivory">
            VITE_SUPABASE_ANON_KEY
          </code>{' '}
          no arquivo{' '}
          <code className="rounded bg-salon-black/60 px-1.5 py-0.5 text-salon-ivory">
            .env
          </code>
          .
        </div>
      ) : null}
    </div>
  );
}
