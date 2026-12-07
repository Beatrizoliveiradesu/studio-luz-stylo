import {
  EstoqueBaixoCard,
  IconAlertTriangle,
  IconDollar,
  IconRefresh,
  IconScissors,
  IconUsers,
  KpiCard,
  ServicosDiaCard,
  StatusBanner,
} from '../components';
import { useDashboard } from '../hooks';
import { formatarHora, formatarMoeda } from '../utils/formatters';

/**
 * Tela principal de gestão diária (Dashboard) do Studio Luz & Stylo.
 */
export function Dashboard({ onNavegar }) {
  const { dados, carregando, erro, recarregar } = useDashboard();

  const faturamentoDia = dados?.faturamentoDia ?? 0;
  const vendasPagasCount = dados?.vendasPagasCount ?? 0;
  const vendasPendentesTotal = dados?.vendasPendentesTotal ?? 0;
  const servicosDoDia = dados?.servicosDoDia ?? [];
  const servicosAtivosCount = dados?.servicosAtivosCount ?? 0;
  const servicosConcluidosCount = dados?.servicosConcluidosCount ?? 0;
  const produtosEstoqueBaixo = dados?.produtosEstoqueBaixo ?? [];
  const totalClientes = dados?.totalClientes ?? 0;

  const subtituloFaturamento =
    vendasPendentesTotal > 0
      ? `${vendasPagasCount} ${vendasPagasCount === 1 ? 'venda paga' : 'vendas pagas'} • ${formatarMoeda(vendasPendentesTotal)} pendente`
      : `${vendasPagasCount} ${vendasPagasCount === 1 ? 'venda paga hoje' : 'vendas pagas hoje'}`;

  const subtituloEstoque =
    produtosEstoqueBaixo.length > 0
      ? `${produtosEstoqueBaixo.length} ${produtosEstoqueBaixo.length === 1 ? 'item precisa' : 'itens precisam'} de reposição`
      : 'Todos os produtos acima do mínimo';

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-salon-gold">
            Visão Geral do Salão
          </p>
          <h2 className="font-display text-2xl font-bold text-salon-ivory sm:text-3xl">
            Dashboard
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {dados?.atualizadoEm && !carregando ? (
            <p className="text-xs text-salon-muted">
              Atualizado às {formatarHora(dados.atualizadoEm)}
            </p>
          ) : null}

          <button
            type="button"
            onClick={recarregar}
            disabled={carregando}
            className="inline-flex items-center gap-2 rounded-xl border border-salon-gold/50 bg-salon-gold/15 px-3.5 py-2 text-xs font-semibold text-salon-gold-light transition hover:bg-salon-gold/25 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <IconRefresh
              className={`h-3.5 w-3.5 ${carregando ? 'animate-spin' : ''}`}
            />
            {carregando ? 'Atualizando...' : 'Atualizar'}
          </button>
        </div>
      </section>

      <StatusBanner erro={erro} onTentarNovamente={recarregar} />

      <section
        aria-label="Indicadores principais"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <KpiCard
          titulo="Faturamento do Dia"
          valor={formatarMoeda(faturamentoDia)}
          subtitulo={subtituloFaturamento}
          Icone={IconDollar}
          variante="destaque"
          carregando={carregando}
        />

        <KpiCard
          titulo="Serviços do Dia"
          valor={String(servicosAtivosCount)}
          subtitulo={`${servicosConcluidosCount} ${servicosConcluidosCount === 1 ? 'concluído' : 'concluídos'} hoje`}
          Icone={IconScissors}
          carregando={carregando}
        />

        <KpiCard
          titulo="Estoque Baixo"
          valor={String(produtosEstoqueBaixo.length)}
          subtitulo={subtituloEstoque}
          Icone={IconAlertTriangle}
          variante={produtosEstoqueBaixo.length > 0 ? 'alerta' : 'padrao'}
          carregando={carregando}
        />

        <KpiCard
          titulo="Total de Clientes"
          valor={String(totalClientes)}
          subtitulo="Clientes ativos cadastrados"
          Icone={IconUsers}
          carregando={carregando}
        />
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-2 lg:col-span-7">
          <ServicosDiaCard
            servicos={servicosDoDia}
            totalAtivos={servicosAtivosCount}
            totalConcluidos={servicosConcluidosCount}
            carregando={carregando}
          />
          {onNavegar ? (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => onNavegar('agendamentos')}
                className="text-xs font-medium text-salon-gold hover:text-salon-gold-light"
              >
                Gerenciar agendamentos &rarr;
              </button>
            </div>
          ) : null}
        </div>

        <div className="space-y-2 lg:col-span-5">
          <EstoqueBaixoCard
            produtos={produtosEstoqueBaixo}
            carregando={carregando}
          />
          {onNavegar ? (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => onNavegar('produtos_estoque')}
                className="text-xs font-medium text-salon-gold hover:text-salon-gold-light"
              >
                Gerenciar estoque &rarr;
              </button>
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}
