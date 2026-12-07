import { formatarHora, formatarMoeda } from '../utils/formatters';
import { IconClock, IconScissors } from './Icons';

const STATUS_BADGE = {
  agendado: {
    rotulo: 'Agendado',
    classe: 'border-salon-border bg-salon-elevated text-salon-ivory',
  },
  confirmado: {
    rotulo: 'Confirmado',
    classe: 'border-salon-gold/40 bg-salon-gold/15 text-salon-gold-light',
  },
  em_atendimento: {
    rotulo: 'Em atendimento',
    classe: 'border-amber-400/40 bg-amber-400/15 text-amber-200',
  },
  concluido: {
    rotulo: 'Concluído',
    classe: 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300',
  },
  cancelado: {
    rotulo: 'Cancelado',
    classe: 'border-rose-500/35 bg-rose-500/15 text-rose-300',
  },
  nao_compareceu: {
    rotulo: 'Não compareceu',
    classe: 'border-zinc-500/35 bg-zinc-500/15 text-zinc-300',
  },
};

/**
 * Painel com a relação dos serviços agendados para o dia atual.
 */
export function ServicosDiaCard({
  servicos = [],
  totalAtivos = 0,
  totalConcluidos = 0,
  carregando = false,
}) {
  return (
    <section className="flex flex-col rounded-2xl border border-salon-gold/25 bg-salon-surface">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-salon-border px-6 py-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-salon-gold/30 bg-salon-gold/10 text-salon-gold">
            <IconScissors className="h-4 w-4" />
          </span>
          <div>
            <h2 className="font-display text-lg font-semibold text-salon-gold-light">
              Serviços do Dia
            </h2>
            <p className="text-xs text-salon-muted">
              Agenda de atendimentos de hoje
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="rounded-full border border-salon-gold/30 bg-salon-gold/10 px-3 py-1 font-medium text-salon-gold-light">
            {totalAtivos} {totalAtivos === 1 ? 'ativo' : 'ativos'}
          </span>
          <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-medium text-emerald-300">
            {totalConcluidos} {totalConcluidos === 1 ? 'concluído' : 'concluídos'}
          </span>
        </div>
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
        ) : servicos.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-salon-border bg-salon-black/40 px-4 py-10 text-center">
            <IconScissors className="mb-2 h-7 w-7 text-salon-gold/50" />
            <p className="text-sm font-medium text-salon-ivory">
              Nenhum serviço agendado para hoje
            </p>
            <p className="mt-1 text-xs text-salon-muted">
              Os atendimentos do dia aparecerão aqui assim que forem registrados.
            </p>
          </div>
        ) : (
          <ul className="space-y-3">
            {servicos.map((agendamento) => {
              const badge =
                STATUS_BADGE[agendamento.status] || STATUS_BADGE.agendado;
              const nomeServico =
                agendamento.servico?.nome || 'Serviço não informado';
              const nomeCliente =
                agendamento.cliente?.nome || 'Cliente não informado';

              return (
                <li
                  key={agendamento.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-salon-border bg-salon-black/60 p-4 transition hover:border-salon-gold/45 sm:flex-row sm:items-center"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="flex shrink-0 items-center gap-1 rounded-lg border border-salon-gold/30 bg-salon-gold/10 px-2.5 py-1.5 text-xs font-semibold text-salon-gold-light">
                      <IconClock className="h-3.5 w-3.5" />
                      {formatarHora(agendamento.data_hora)}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-salon-ivory">
                        {nomeServico}
                      </p>
                      <p className="mt-0.5 text-xs text-salon-muted">
                        Cliente: <span className="text-salon-ivory/90">{nomeCliente}</span>
                        {agendamento.profissional
                          ? ` • Prof.: ${agendamento.profissional}`
                          : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 sm:justify-end">
                    <span className="text-sm font-semibold text-salon-gold">
                      {formatarMoeda(agendamento.valor_previsto)}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${badge.classe}`}
                    >
                      {badge.rotulo}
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
