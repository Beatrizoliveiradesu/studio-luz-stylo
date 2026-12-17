import { useMemo, useState } from 'react';
import {
  EmptyState,
  IconDollar,
  IconPlus,
  IconRefresh,
  IconSearch,
  StatusBanner,
  VendaRapidaModal,
} from '../components';
import { ATENDENTES_VENDA, FORMAS_PAGAMENTO } from '../constants/salon';
import { useVendas } from '../hooks';
import { calcularRepasseVenda } from '../services';
import {
  formatarDataCurta,
  formatarHora,
  formatarMoeda,
} from '../utils/formatters';

const FORMAS_PAGAMENTO_MAP = Object.freeze(
  Object.fromEntries(FORMAS_PAGAMENTO.map((fp) => [fp.valor, fp.rotulo]))
);

/**
 * Resolve os valores de repasse (70% profissional e 30% salão) de uma venda,
 * calculando automaticamente caso o registro seja antigo e não possua os campos salvos.
 */
function obterValoresRepasse(venda) {
  const total = Number(venda?.valor_total || 0);
  const temProf =
    venda?.valor_profissional !== undefined &&
    venda?.valor_profissional !== null;
  const temSalao =
    venda?.valor_salao !== undefined && venda?.valor_salao !== null;

  if (temProf && temSalao) {
    return {
      valorProfissional: Number(venda.valor_profissional),
      valorSalao: Number(venda.valor_salao),
    };
  }

  const calculado = calcularRepasseVenda(total);
  return {
    valorProfissional: calculado.valor_profissional,
    valorSalao: calculado.valor_salao,
  };
}

/**
 * Tela de Vendas listando cliente, serviço, quem atendeu, valor total,
 * valor profissional (70%) e valor salão (30%).
 */
export function Vendas() {
  const { vendas, carregando, erro, limparErro, recarregar } = useVendas();

  const [busca, setBusca] = useState('');
  const [atendenteFiltro, setAtendenteFiltro] = useState('Todas');
  const [pagamentoFiltro, setPagamentoFiltro] = useState('todos');

  const [modalVendaAberto, setModalVendaAberto] = useState(false);
  const [mensagemSucesso, setMensagemSucesso] = useState('');

  const vendasFiltradas = useMemo(() => {
    const termo = busca.trim().toLowerCase();

    return vendas.filter((venda) => {
      if (
        atendenteFiltro !== 'Todas' &&
        (venda.quem_atendeu || '') !== atendenteFiltro
      ) {
        return false;
      }

      if (
        pagamentoFiltro !== 'todos' &&
        venda.forma_pagamento !== pagamentoFiltro
      ) {
        return false;
      }

      if (!termo) return true;

      return [
        venda.cliente?.nome,
        venda.servico?.nome,
        venda.descricao,
        venda.quem_atendeu,
      ]
        .filter(Boolean)
        .some((campo) => campo.toLowerCase().includes(termo));
    });
  }, [vendas, busca, atendenteFiltro, pagamentoFiltro]);

  const resumo = useMemo(() => {
    let totalVendido = 0;
    let totalProfissional = 0;
    let totalSalao = 0;
    let totalAna = 0;
    let totalKeila = 0;

    for (const venda of vendasFiltradas) {
      if (venda.status_pagamento === 'cancelado') continue;
      const valorTotal = Number(venda.valor_total || 0);
      const { valorProfissional, valorSalao } = obterValoresRepasse(venda);

      totalVendido += valorTotal;
      totalProfissional += valorProfissional;
      totalSalao += valorSalao;

      if (venda.quem_atendeu === 'Ana') {
        totalAna += valorProfissional;
      } else if (venda.quem_atendeu === 'Keila') {
        totalKeila += valorProfissional;
      }
    }

    return {
      quantidade: vendasFiltradas.length,
      totalVendido,
      totalProfissional,
      totalSalao,
      totalAna,
      totalKeila,
    };
  }, [vendasFiltradas]);

  /** Atualiza a listagem e exibe confirmação após concluir uma nova venda. */
  function handleVendaConcluida(venda) {
    const baixas = venda?._baixasEstoque || [];
    const atendenteInfo = venda?.quem_atendeu
      ? ` • Atendente: ${venda.quem_atendeu}`
      : '';
    const repasseInfo =
      venda?.valor_profissional !== undefined
        ? ` (Profissional 70%: ${formatarMoeda(venda.valor_profissional)} • Salão 30%: ${formatarMoeda(venda.valor_salao)})`
        : '';

    if (baixas.length > 0) {
      const resumoBaixas = baixas
        .map(
          (item) =>
            `${item.nome} (-${item.quantidadeBaixada} ${item.unidade})`
        )
        .join('; ');
      setMensagemSucesso(
        `Venda de ${formatarMoeda(venda.valor_total)} registrada${atendenteInfo}${repasseInfo}. Baixa de estoque: ${resumoBaixas}.`
      );
    } else {
      setMensagemSucesso(
        `Venda de ${formatarMoeda(venda.valor_total)} registrada${atendenteInfo}${repasseInfo}!`
      );
    }
    recarregar();
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-salon-gold">
            Faturamento e Repasses (70% / 30%)
          </p>
          <h2 className="font-display text-2xl font-bold text-salon-ivory sm:text-3xl">
            Vendas
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={recarregar}
            disabled={carregando}
            className="inline-flex items-center gap-2 rounded-xl border border-salon-border bg-salon-surface px-3.5 py-2 text-xs font-medium text-salon-ivory transition hover:border-salon-gold/50 disabled:opacity-60"
          >
            <IconRefresh
              className={`h-3.5 w-3.5 ${carregando ? 'animate-spin' : ''}`}
            />
            Atualizar
          </button>

          <button
            type="button"
            onClick={() => setModalVendaAberto(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-salon-gold bg-salon-gold px-4 py-2 text-xs font-bold text-salon-black shadow-lg shadow-salon-gold/20 transition hover:bg-salon-gold-light"
          >
            <IconPlus className="h-4 w-4" />
            Registrar Venda
          </button>
        </div>
      </section>

      <StatusBanner
        erro={erro}
        sucesso={mensagemSucesso}
        onTentarNovamente={recarregar}
        onFecharErro={limparErro}
        onFecharSucesso={() => setMensagemSucesso('')}
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-salon-gold/55 bg-gradient-to-br from-salon-surface via-salon-surface to-salon-gold/10 p-4">
          <p className="text-xs uppercase tracking-wider text-salon-muted">
            Valor Total das Vendas
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-salon-gold-light">
            {formatarMoeda(resumo.totalVendido)}
          </p>
          <p className="mt-1 text-[11px] text-salon-muted">
            {resumo.quantidade}{' '}
            {resumo.quantidade === 1 ? 'venda listada' : 'vendas listadas'}
          </p>
        </div>

        <div className="rounded-2xl border border-salon-gold/25 bg-salon-surface p-4">
          <p className="text-xs uppercase tracking-wider text-salon-muted">
            Profissionais (70%)
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-salon-ivory">
            {formatarMoeda(resumo.totalProfissional)}
          </p>
          <p className="mt-1 text-[11px] text-salon-muted">
            Ana: {formatarMoeda(resumo.totalAna)} • Keila:{' '}
            {formatarMoeda(resumo.totalKeila)}
          </p>
        </div>

        <div className="rounded-2xl border border-salon-gold/25 bg-salon-surface p-4">
          <p className="text-xs uppercase tracking-wider text-salon-muted">
            Salão (30%)
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-emerald-300">
            {formatarMoeda(resumo.totalSalao)}
          </p>
          <p className="mt-1 text-[11px] text-salon-muted">
            Participação do Studio Luz &amp; Stylo
          </p>
        </div>

        <div className="rounded-2xl border border-salon-gold/25 bg-salon-surface p-4">
          <p className="text-xs uppercase tracking-wider text-salon-muted">
            Atendimentos Registrados
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-salon-ivory">
            {resumo.quantidade}
          </p>
          <p className="mt-1 text-[11px] text-salon-muted">
            Repasse automático 70% / 30%
          </p>
        </div>
      </section>

      <section className="flex flex-col gap-3 rounded-2xl border border-salon-border bg-salon-surface p-4 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <IconSearch className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-salon-muted" />
          <input
            type="search"
            value={busca}
            onChange={(event) => setBusca(event.target.value)}
            placeholder="Buscar por cliente, serviço ou quem atendeu..."
            className="w-full rounded-xl border border-salon-border bg-salon-black/80 py-2.5 pl-10 pr-4 text-sm text-salon-ivory placeholder:text-salon-muted/60 focus:border-salon-gold focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {['Todas', ...ATENDENTES_VENDA].map((atendente) => {
            const ativo = atendenteFiltro === atendente;
            return (
              <button
                key={atendente}
                type="button"
                onClick={() => setAtendenteFiltro(atendente)}
                className={`rounded-xl border px-3 py-2 text-xs font-medium transition ${
                  ativo
                    ? 'border-salon-gold bg-salon-gold/20 font-semibold text-salon-gold-light'
                    : 'border-salon-border bg-salon-black/70 text-salon-muted hover:text-salon-ivory'
                }`}
              >
                {atendente === 'Todas' ? 'Todas atendentes' : atendente}
              </button>
            );
          })}

          <select
            value={pagamentoFiltro}
            onChange={(event) => setPagamentoFiltro(event.target.value)}
            aria-label="Filtrar por forma de pagamento"
            className="rounded-xl border border-salon-border bg-salon-black/80 px-3 py-2 text-xs font-medium text-salon-ivory focus:border-salon-gold focus:outline-none"
          >
            <option value="todos">Todos os pagamentos</option>
            {FORMAS_PAGAMENTO.map((fp) => (
              <option key={fp.valor} value={fp.valor}>
                {fp.rotulo}
              </option>
            ))}
          </select>
        </div>
      </section>

      {carregando ? (
        <div className="space-y-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-20 animate-pulse rounded-2xl border border-salon-border bg-salon-surface"
            />
          ))}
        </div>
      ) : vendasFiltradas.length === 0 ? (
        <EmptyState
          Icone={IconDollar}
          titulo="Nenhuma venda encontrada"
          descricao="Registre uma venda de serviço informando quem atendeu para calcular automaticamente 70% profissional e 30% salão."
          acao={
            <button
              type="button"
              onClick={() => setModalVendaAberto(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-salon-gold bg-salon-gold/15 px-4 py-2 text-xs font-semibold text-salon-gold-light hover:bg-salon-gold/25"
            >
              <IconPlus className="h-4 w-4" />
              Registrar Venda
            </button>
          }
        />
      ) : (
        <>
          {/* Tabela para telas médias e grandes */}
          <div className="hidden overflow-hidden rounded-2xl border border-salon-gold/25 bg-salon-surface md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-salon-border bg-salon-black/70 text-xs uppercase tracking-wider text-salon-gold">
                  <tr>
                    <th className="px-5 py-3.5 font-semibold">Cliente</th>
                    <th className="px-5 py-3.5 font-semibold">Serviço</th>
                    <th className="px-5 py-3.5 font-semibold">Quem atendeu</th>
                    <th className="px-5 py-3.5 text-right font-semibold">
                      Valor Total
                    </th>
                    <th className="px-5 py-3.5 text-right font-semibold">
                      Profissional (70%)
                    </th>
                    <th className="px-5 py-3.5 text-right font-semibold">
                      Salão (30%)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-salon-border/70">
                  {vendasFiltradas.map((venda) => {
                    const { valorProfissional, valorSalao } =
                      obterValoresRepasse(venda);
                    const nomeCliente =
                      venda.cliente?.nome || 'Atendimento avulso';
                    const nomeServico =
                      venda.servico?.nome ||
                      venda.descricao ||
                      'Serviço do salão';
                    const pagamentoRotulo =
                      FORMAS_PAGAMENTO_MAP[venda.forma_pagamento] ||
                      venda.forma_pagamento ||
                      'PIX';

                    return (
                      <tr
                        key={venda.id}
                        className="transition hover:bg-salon-elevated/50"
                      >
                        <td className="px-5 py-4 font-medium text-salon-ivory">
                          <div>{nomeCliente}</div>
                          <div className="mt-0.5 text-xs text-salon-muted">
                            {formatarDataCurta(venda.data_venda)} •{' '}
                            {formatarHora(venda.data_venda)}
                          </div>
                        </td>
                        <td className="px-5 py-4 text-salon-ivory/90">
                          <div>{nomeServico}</div>
                          <div className="mt-0.5 text-xs text-salon-muted">
                            {pagamentoRotulo}
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <span className="inline-flex rounded-full border border-salon-gold/35 bg-salon-gold/10 px-3 py-1 text-xs font-semibold text-salon-gold-light">
                            {venda.quem_atendeu || 'Não informado'}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right font-semibold text-salon-gold-light">
                          {formatarMoeda(venda.valor_total)}
                        </td>
                        <td className="px-5 py-4 text-right font-medium text-salon-ivory">
                          {formatarMoeda(valorProfissional)}
                        </td>
                        <td className="px-5 py-4 text-right font-medium text-emerald-300">
                          {formatarMoeda(valorSalao)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Cartões responsivos para mobile */}
          <section className="space-y-3 md:hidden">
            {vendasFiltradas.map((venda) => {
              const { valorProfissional, valorSalao } =
                obterValoresRepasse(venda);
              const nomeCliente = venda.cliente?.nome || 'Atendimento avulso';
              const nomeServico =
                venda.servico?.nome || venda.descricao || 'Serviço do salão';
              const pagamentoRotulo =
                FORMAS_PAGAMENTO_MAP[venda.forma_pagamento] ||
                venda.forma_pagamento ||
                'PIX';

              return (
                <article
                  key={venda.id}
                  className="rounded-2xl border border-salon-gold/25 bg-salon-surface p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="truncate font-display text-base font-bold text-salon-ivory">
                        {nomeServico}
                      </h3>
                      <p className="mt-0.5 text-xs text-salon-muted">
                        Cliente:{' '}
                        <span className="text-salon-ivory">{nomeCliente}</span>
                      </p>
                      <p className="mt-0.5 text-[11px] text-salon-muted">
                        {formatarDataCurta(venda.data_venda)} às{' '}
                        {formatarHora(venda.data_venda)} • {pagamentoRotulo}
                      </p>
                    </div>

                    <span className="shrink-0 rounded-full border border-salon-gold/35 bg-salon-gold/10 px-2.5 py-1 text-xs font-semibold text-salon-gold-light">
                      {venda.quem_atendeu || 'Não informado'}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 rounded-xl border border-salon-border bg-salon-black/60 p-3 text-xs">
                    <div>
                      <p className="text-[10px] uppercase text-salon-muted">
                        Total
                      </p>
                      <p className="mt-0.5 font-bold text-salon-gold-light">
                        {formatarMoeda(venda.valor_total)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase text-salon-muted">
                        Prof. (70%)
                      </p>
                      <p className="mt-0.5 font-semibold text-salon-ivory">
                        {formatarMoeda(valorProfissional)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase text-salon-muted">
                        Salão (30%)
                      </p>
                      <p className="mt-0.5 font-semibold text-emerald-300">
                        {formatarMoeda(valorSalao)}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        </>
      )}

      <VendaRapidaModal
        aberto={modalVendaAberto}
        onFechar={() => setModalVendaAberto(false)}
        onSucesso={handleVendaConcluida}
      />
    </div>
  );
}
