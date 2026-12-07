/**
 * Estado vazio padronizado para listas e tabelas sem resultados.
 */
export function EmptyState({ Icone, titulo, descricao, acao }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-salon-border bg-salon-surface/50 px-6 py-12 text-center">
      {Icone ? <Icone className="mb-3 h-8 w-8 text-salon-gold/60" /> : null}
      <p className="text-sm font-semibold text-salon-ivory">{titulo}</p>
      {descricao ? (
        <p className="mt-1 max-w-md text-xs text-salon-muted">{descricao}</p>
      ) : null}
      {acao ? <div className="mt-4">{acao}</div> : null}
    </div>
  );
}
