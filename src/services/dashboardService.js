import { TABELAS } from './database';
import { getSupabaseClient, isSupabaseConfigured } from './supabaseClient';
import { obterIntervaloDiaLocal } from '../utils/formatters';

function criarHorarioHojeIso(hora, minuto) {
  const data = new Date();
  data.setHours(hora, minuto, 0, 0);
  return data.toISOString();
}

function obterDadosDemonstracao() {
  return {
    modoDemo: true,
    faturamentoDia: 1240,
    vendasPagasCount: 6,
    vendasPendentesTotal: 180,
    servicosDoDia: [
      {
        id: 'demo-ag-1',
        data_hora: criarHorarioHojeIso(9, 0),
        duracao_minutos: 90,
        valor_previsto: 280,
        status: 'concluido',
        profissional: 'Beatriz Oliveira',
        cliente: { id: 'c1', nome: 'Camila Andrade' },
        servico: { id: 's1', nome: 'Hidratação Ouro + Escova', categoria: 'Cabelo' },
      },
      {
        id: 'demo-ag-2',
        data_hora: criarHorarioHojeIso(11, 0),
        duracao_minutos: 150,
        valor_previsto: 520,
        status: 'concluido',
        profissional: 'Beatriz Oliveira',
        cliente: { id: 'c2', nome: 'Juliana Ferreira' },
        servico: { id: 's2', nome: 'Mechas Iluminadas Stylo', categoria: 'Coloração' },
      },
      {
        id: 'demo-ag-3',
        data_hora: criarHorarioHojeIso(14, 30),
        duracao_minutos: 60,
        valor_previsto: 110,
        status: 'em_atendimento',
        profissional: 'Marina Souza',
        cliente: { id: 'c3', nome: 'Patrícia Lima' },
        servico: { id: 's3', nome: 'Manicure & Pedicure Spa', categoria: 'Unhas' },
      },
      {
        id: 'demo-ag-4',
        data_hora: criarHorarioHojeIso(16, 0),
        duracao_minutos: 45,
        valor_previsto: 150,
        status: 'confirmado',
        profissional: 'Beatriz Oliveira',
        cliente: { id: 'c4', nome: 'Fernanda Costa' },
        servico: { id: 's4', nome: 'Corte Feminino Personalizado', categoria: 'Cabelo' },
      },
      {
        id: 'demo-ag-5',
        data_hora: criarHorarioHojeIso(17, 30),
        duracao_minutos: 40,
        valor_previsto: 90,
        status: 'agendado',
        profissional: 'Marina Souza',
        cliente: { id: 'c5', nome: 'Larissa Rocha' },
        servico: { id: 's5', nome: 'Design de Sobrancelhas', categoria: 'Estética' },
      },
    ],
    servicosAtivosCount: 5,
    servicosConcluidosCount: 2,
    produtosEstoqueBaixo: [
      {
        id: 'demo-prod-1',
        nome: 'Pó Descolorante Platinum 500g',
        marca: 'Luz Pro',
        categoria: 'Coloração',
        unidade: 'un',
        quantidade_atual: 0,
        estoque_minimo: 3,
      },
      {
        id: 'demo-prod-2',
        nome: 'Máscara Nutrição Ouro 1kg',
        marca: 'Stylo Care',
        categoria: 'Tratamento',
        unidade: 'un',
        quantidade_atual: 1,
        estoque_minimo: 4,
      },
      {
        id: 'demo-prod-3',
        nome: 'Oxidante Cremoso 30 Vol 900ml',
        marca: 'Luz Pro',
        categoria: 'Coloração',
        unidade: 'fr',
        quantidade_atual: 2,
        estoque_minimo: 5,
      },
    ],
    totalClientes: 148,
    atualizadoEm: new Date().toISOString(),
  };
}

/**
 * Busca os indicadores e listas do dia para o Dashboard do salão.
 * Quando o Supabase ainda não estiver configurado no .env, retorna dados de demonstração.
 */
export async function buscarDadosDashboard() {
  if (!isSupabaseConfigured) {
    return obterDadosDemonstracao();
  }

  const supabase = getSupabaseClient();
  const { inicioIso, fimIso } = obterIntervaloDiaLocal();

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

  const vendasHoje = vendasRes.data ?? [];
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

  const servicosDoDia = agendamentosRes.data ?? [];
  const servicosAtivos = servicosDoDia.filter(
    (item) => item.status !== 'cancelado' && item.status !== 'nao_compareceu'
  );
  const servicosConcluidos = servicosDoDia.filter(
    (item) => item.status === 'concluido'
  );

  const produtosEstoqueBaixo = (produtosRes.data ?? [])
    .filter(
      (produto) =>
        Number(produto.quantidade_atual) <= Number(produto.estoque_minimo)
    )
    .sort(
      (a, b) =>
        a.quantidade_atual - a.estoque_minimo - (b.quantidade_atual - b.estoque_minimo)
    );

  return {
    modoDemo: false,
    faturamentoDia,
    vendasPagasCount: vendasPagas.length,
    vendasPendentesTotal,
    servicosDoDia,
    servicosAtivosCount: servicosAtivos.length,
    servicosConcluidosCount: servicosConcluidos.length,
    produtosEstoqueBaixo,
    totalClientes: clientesRes.count ?? 0,
    atualizadoEm: new Date().toISOString(),
  };
}
