import { useState } from 'react';
import {
  EstoqueBaixoCard,
  IconAlertTriangle,
  IconDollar,
  IconPlus,
  IconRefresh,
  IconScissors,
  IconUsers,
  KpiCard,
  ServicosDiaCard,
  StatusBanner,
  VendaRapidaModal,
} from '../components';
import { useDashboard } from '../hooks';
import { formatarHora, formatarMoeda } from '../utils/formatters';

/**
 * Tela principal de gestão diária (Dashboard) do Studio Luz & Stylo.
 */
export function Dashboard({ onNavegar }) {
  const { dados, carregando, erro, recarregar } = useDashboard();
  const [modalVendaAberto, setModalVendaAberto] = useState(false);
  const [mensagemSucesso, setMensagemSucesso] = useState('');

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

  /** Atualiza os indicadores do Dashboard após registrar uma venda de serviço. */
  function handleVendaConcluida(venda) {
    const baixas = venda?._baixasEstoque || [];
    const atendenteInfo = venda?.quem_atendeu
      ? ` • Atendente: ${venda.quem_atendeu}`
      : '';
    if (baixas.length > 0) {
      const resumoBaixas = baixas
        .map(
          (item) =>
            `${item.nome} (-${item.quantidadeBaixada} ${item.unidade}, saldo: ${item.novaQuantidade} ${item.unidade})`
        )
        .join('; ');
      setMensagemSucesso(
        `Venda de ${formatarMoeda(venda.valor_total)} registrada${atendenteInfo}! Baixa automática no estoque: ${resumoBaixas}.`
      );
    } else {
      setMensagemSucesso(
        `Venda de ${formatarMoeda(venda.valor_total)} registrada${atendenteInfo}!`
      );
    }
    recarregar();
  }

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

        <div className="flex flex-wrap items-center gap-2.5">
          {dados?.atualizadoEm && !carregando ? (
            <p className="text-xs text-salon-muted">
              Atualizado às {formatarHora(dados.atualizadoEm)}
            </p>
          ) : null}

          <button
            type="button"
            onClick={recarregar}
            disabled={carregando}
            className="inline-flex items-center gap-2 rounded-xl border border-salon-border bg-salon-surface px-3.5 py-2 text-xs font-medium text-salon-ivory transition hover:border-salon-gold/50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <IconRefresh
              className={`h-3.5 w-3.5 ${carregando ? 'animate-spin' : ''}`}
            />
            {carregando ? 'Atualizando...' : 'Atualizar'}
          </button>

          <button
            type="button"
            onClick={() => setModalVendaAberto(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-salon-gold bg-salon-gold px-4 py-2 text-xs font-bold text-salon-black shadow-lg shadow-salon-gold/20 transition hover:bg-salon-gold-light"
          >
            <IconPlus className="h-4 w-4" />
            Venda de Serviço
          </button>
        </div>
      </section>

      <StatusBanner
        erro={erro}
        sucesso={mensagemSucesso}
        onTentarNovamente={recarregar}
        onFecharSucesso={() => setMensagemSucesso('')}
      />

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

      <VendaRapidaModal
        aberto={modalVendaAberto}
        onFechar={() => setModalVendaAberto(false)}
        onSucesso={handleVendaConcluida}
      />
    </div>
  );
}
