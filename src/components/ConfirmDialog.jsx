import { ModalDialog } from './ModalDialog';

/**
 * Diálogo de confirmação para ações destrutivas (exclusão).
 */
export function ConfirmDialog({
  aberto,
  titulo = 'Confirmar exclusão',
  mensagem,
  textoConfirmar = 'Excluir',
  carregando = false,
  onConfirmar,
  onCancelar,
}) {
  return (
    <ModalDialog
      aberto={aberto}
      titulo={titulo}
      onFechar={onCancelar}
      larguraMaxima="max-w-md"
    >
      <p className="text-sm leading-relaxed text-salon-ivory/90">{mensagem}</p>

      <div className="mt-6 flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={onCancelar}
          disabled={carregando}
          className="rounded-xl border border-salon-border bg-salon-black/70 px-4 py-2 text-xs font-medium text-salon-ivory transition hover:border-salon-gold/40 disabled:opacity-50"
        >
          Cancelar
        </button>
        <button
          type="button"
          onClick={onConfirmar}
          disabled={carregando}
          className="rounded-xl border border-rose-500/50 bg-rose-500/20 px-4 py-2 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/30 disabled:opacity-50"
        >
          {carregando ? 'Excluindo...' : textoConfirmar}
        </button>
      </div>
    </ModalDialog>
  );
}
