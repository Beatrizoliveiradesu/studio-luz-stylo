import { TABELAS } from './database';
import { demoStore } from './demoStore';
import { getSupabaseClient, isSupabaseConfigured } from './supabaseClient';
import { obterIntervaloDiaLocal } from '../utils/formatters';

/**
 * Consolida os indicadores financeiros, serviços do dia e alertas de estoque baixo.
 */
function resumirDadosDashboard({
  modoDemo,
  vendasHoje,
  servicosDoDia,
  produtosAtivos,
  totalClientes,
}) {
  const vendasPagas = vendasHoje.filter((v) => v.status_pagamento === 'pago');
  const vendasPendentes = vendasHoje.filter(
    (v) => v.status_pagamento === 'pendente'
  );

  const faturamentoDia = vendasPagas.reduce(
    (acumulado, venda) => acumulado + Number(venda.valor_total || 0),
    0
  );
  const vendasPendentesTotal = vendasPendentes.reduce(
    (acumulado, venda) => acumulado + Number(venda.valor_total || 0),
    0
  );

  const servicosAtivos = servicosDoDia.filter(
    (item) => item.status !== 'cancelado' && item.status !== 'nao_compareceu'
  );
  const servicosConcluidos = servicosDoDia.filter(
    (item) => item.status === 'concluido'
  );

  const produtosEstoqueBaixo = produtosAtivos
    .filter(
      (produto) =>
        Number(produto.quantidade_atual) <= Number(produto.estoque_minimo)
    )
    .sort(
      (a, b) =>
        a.quantidade_atual -
        a.estoque_minimo -
        (b.quantidade_atual - b.estoque_minimo)
    );

  return {
    modoDemo,
    faturamentoDia,
    vendasPagasCount: vendasPagas.length,
    vendasPendentesTotal,
    servicosDoDia,
    servicosAtivosCount: servicosAtivos.length,
    servicosConcluidosCount: servicosConcluidos.length,
    produtosEstoqueBaixo,
    totalClientes,
    atualizadoEm: new Date().toISOString(),
  };
}

/**
 * Busca os indicadores e listas do dia para o Dashboard do salão.
 * Em Modo Demonstração, lê diretamente do armazenamento local compartilhado.
 */
export async function buscarDadosDashboard() {
  const { inicioIso, fimIso } = obterIntervaloDiaLocal();

  if (!isSupabaseConfigured) {
    const estado = demoStore.obterTudo();
    const vendasHoje = estado.vendas.filter(
      (v) => v.data_venda >= inicioIso && v.data_venda <= fimIso
    );
    const servicosDoDia = estado.agendamentos
      .filter((a) => a.data_hora >= inicioIso && a.data_hora <= fimIso)
      .sort((a, b) => a.data_hora.localeCompare(b.data_hora));
    const produtosAtivos = estado.produtos_estoque.filter((p) => p.ativo !== false);
    const totalClientes = estado.clientes.filter((c) => c.ativo !== false).length;

    return resumirDadosDashboard({
      modoDemo: true,
      vendasHoje,
      servicosDoDia,
      produtosAtivos,
      totalClientes,
    });
  }

  const supabase = getSupabaseClient();

  const [vendasRes, agendamentosRes, produtosRes, clientesRes] =
    await Promise.all([
      supabase
        .from(TABELAS.VENDAS)
        .select('id, valor_total, status_pagamento, data_venda')
        .gte('data_venda', inicioIso)
        .lte('data_venda', fimIso),
      supabase
        .from(TABELAS.AGENDAMENTOS)
        .select(
          'id, profissional, data_hora, duracao_minutos, valor_previsto, status, cliente:clientes(id, nome), servico:servicos(id, nome, categoria)'
        )
        .gte('data_hora', inicioIso)
        .lte('data_hora', fimIso)
        .order('data_hora', { ascending: true }),
      supabase
        .from(TABELAS.PRODUTOS_ESTOQUE)
        .select('id, nome, marca, categoria, unidade, quantidade_atual, estoque_minimo')
        .eq('ativo', true)
        .order('quantidade_atual', { ascending: true }),
      supabase
        .from(TABELAS.CLIENTES)
        .select('id', { count: 'exact', head: true })
        .eq('ativo', true),
    ]);

  const primeiroErro =
    vendasRes.error ||
    agendamentosRes.error ||
    produtosRes.error ||
    clientesRes.error;

  if (primeiroErro) {
    throw primeiroErro;
  }

  return resumirDadosDashboard({
    modoDemo: false,
    vendasHoje: vendasRes.data ?? [],
    servicosDoDia: agendamentosRes.data ?? [],
    produtosAtivos: produtosRes.data ?? [],
    totalClientes: clientesRes.count ?? 0,
  });
}
