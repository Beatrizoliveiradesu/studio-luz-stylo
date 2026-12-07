import { IconAlertTriangle, IconPackage } from './Icons';

/**
 * Painel de alerta para produtos com quantidade igual ou abaixo do estoque mínimo.
 */
export function EstoqueBaixoCard({ produtos = [], carregando = false }) {
  return (
    <section className="flex flex-col rounded-2xl border border-salon-gold/25 bg-salon-surface">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-salon-border px-6 py-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-500/35 bg-amber-500/15 text-amber-300">
            <IconAlertTriangle className="h-4 w-4" />
          </span>
          <div>
            <h2 className="font-display text-lg font-semibold text-salon-gold-light">
              Produtos com Estoque Baixo
            </h2>
            <p className="text-xs text-salon-muted">
              Itens abaixo ou no limite mínimo de reposição
            </p>
          </div>
        </div>

        <span
          className={`rounded-full border px-3 py-1 text-xs font-medium ${
            produtos.length > 0
              ? 'border-amber-500/35 bg-amber-500/15 text-amber-300'
              : 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300'
          }`}
        >
          {produtos.length} {produtos.length === 1 ? 'alerta' : 'alertas'}
        </span>
      </div>

      <div className="flex-1 p-4 sm:p-6">
        {carregando ? (
          <div className="space-y-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-16 animate-pulse rounded-xl border border-salon-border bg-salon-elevated/60"
              />
            ))}
          </div>
        ) : produtos.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-salon-border bg-salon-black/40 px-4 py-10 text-center">
            <IconPackage className="mb-2 h-7 w-7 text-emerald-400/70" />
            <p className="text-sm font-medium text-salon-ivory">
              Estoque em dia
            </p>
            <p className="mt-1 text-xs text-salon-muted">
              Todos os produtos ativos estão acima do estoque mínimo.
            </p>
          </div>
        ) : (
          <ul className="space-y-3">
            {produtos.map((produto) => {
              const esgotado = Number(produto.quantidade_atual) === 0;
              const minimo = Math.max(1, Number(produto.estoque_minimo || 1));
              const percentual = Math.min(
                100,
                Math.round((Number(produto.quantidade_atual) / minimo) * 100)
              );

              return (
                <li
                  key={produto.id}
                  className="rounded-xl border border-salon-border bg-salon-black/60 p-4 transition hover:border-amber-400/45"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-salon-ivory">
                        {produto.nome}
                      </p>
                      <p className="mt-0.5 text-xs text-salon-muted">
                        {[produto.marca, produto.categoria]
                          .filter(Boolean)
                          .join(' • ') || 'Uso profissional'}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                        esgotado
                          ? 'border-rose-500/40 bg-rose-500/15 text-rose-300'
                          : 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                      }`}
                    >
                      {esgotado ? 'Esgotado' : 'Repor'}
                    </span>
                  </div>

                  <div className="mt-3 flex items-center gap-3">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-salon-elevated">
                      <div
                        className={`h-full rounded-full transition-all ${
                          esgotado ? 'bg-rose-500' : 'bg-amber-400'
                        }`}
                        style={{ width: `${percentual}%` }}
                      />
                    </div>
                    <span className="shrink-0 text-xs font-medium text-salon-ivory">
                      {produto.quantidade_atual} / {produto.estoque_minimo}{' '}
                      {produto.unidade || 'un'}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
