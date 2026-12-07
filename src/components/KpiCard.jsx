const VARIANTES = {
  destaque: {
    container:
      'border-salon-gold/60 bg-gradient-to-br from-salon-surface via-salon-surface to-salon-gold/10 shadow-lg shadow-salon-gold/10',
    icone: 'border-salon-gold/50 bg-salon-gold/20 text-salon-gold-light',
    valor: 'text-salon-gold-light',
  },
  alerta: {
    container:
      'border-amber-500/45 bg-gradient-to-br from-salon-surface via-salon-surface to-amber-500/10',
    icone: 'border-amber-500/45 bg-amber-500/15 text-amber-300',
    valor: 'text-amber-300',
  },
  padrao: {
    container: 'border-salon-gold/25 bg-salon-surface',
    icone: 'border-salon-gold/30 bg-salon-gold/10 text-salon-gold',
    valor: 'text-salon-ivory',
  },
};

/**
 * Cartão de indicador principal (KPI) com tema preto e dourado.
 */
export function KpiCard({
  titulo,
  valor,
  subtitulo,
  Icone,
  variante = 'padrao',
  carregando = false,
}) {
  const estilo = VARIANTES[variante] || VARIANTES.padrao;

  return (
    <article
      className={`rounded-2xl border p-5 transition hover:border-salon-gold/70 ${estilo.container}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-salon-muted">
            {titulo}
          </p>

          {carregando ? (
            <div className="mt-3 h-8 w-28 animate-pulse rounded-lg bg-salon-elevated" />
          ) : (
            <p
              className={`mt-2 truncate font-display text-2xl font-bold sm:text-3xl ${estilo.valor}`}
            >
              {valor}
            </p>
          )}
        </div>

        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${estilo.icone}`}
        >
          {Icone ? <Icone className="h-5 w-5" /> : null}
        </div>
      </div>

      {carregando ? (
        <div className="mt-4 h-3.5 w-36 animate-pulse rounded bg-salon-elevated" />
      ) : (
        <p className="mt-3 text-xs text-salon-muted">{subtitulo}</p>
      )}
    </article>
  );
}
