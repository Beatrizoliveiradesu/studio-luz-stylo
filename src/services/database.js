import { getSupabaseClient } from './supabaseClient';

/** Nomes oficiais das tabelas no banco de dados (Supabase / PostgreSQL). */
export const TABELAS = Object.freeze({
  CLIENTES: 'clientes',
  SERVICOS: 'servicos',
  PRODUTOS_ESTOQUE: 'produtos_estoque',
  AGENDAMENTOS: 'agendamentos',
  VENDAS: 'vendas',
});

/** Metadados iniciais das tabelas previstas no schema.sql. */
export const ESTRUTURA_BANCO = Object.freeze({
  [TABELAS.CLIENTES]: {
    tabela: TABELAS.CLIENTES,
    ordemPadrao: 'nome',
    ascendente: true,
  },
  [TABELAS.SERVICOS]: {
    tabela: TABELAS.SERVICOS,
    ordemPadrao: 'nome',
    ascendente: true,
  },
  [TABELAS.PRODUTOS_ESTOQUE]: {
    tabela: TABELAS.PRODUTOS_ESTOQUE,
    ordemPadrao: 'nome',
    ascendente: true,
  },
  [TABELAS.AGENDAMENTOS]: {
    tabela: TABELAS.AGENDAMENTOS,
    ordemPadrao: 'data_hora',
    ascendente: true,
  },
  [TABELAS.VENDAS]: {
    tabela: TABELAS.VENDAS,
    ordemPadrao: 'data_venda',
    ascendente: false,
  },
});

/**
 * Cria um repositório CRUD genérico para qualquer tabela do Supabase.
 */
export function createTableRepository(
  tabela,
  { ordemPadrao = 'created_at', ascendente = true } = {}
) {
  return {
    tabela,

    async listar({ ordem = ordemPadrao, ascending = ascendente, filtros = {} } = {}) {
      const client = getSupabaseClient();
      let query = client.from(tabela).select('*').order(ordem, { ascending });

      for (const [coluna, valor] of Object.entries(filtros)) {
        if (valor !== undefined && valor !== null && valor !== '') {
          query = query.eq(coluna, valor);
        }
      }

      const { data, error } = await query;
      if (error) throw error;
      return data;
    },

    async buscarPorId(id) {
      const client = getSupabaseClient();
      const { data, error } = await client
        .from(tabela)
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      return data;
    },

    async criar(registro) {
      const client = getSupabaseClient();
      const { data, error } = await client
        .from(tabela)
        .insert(registro)
        .select()
        .single();

      if (error) throw error;
      return data;
    },

    async atualizar(id, alteracoes) {
      const client = getSupabaseClient();
      const { data, error } = await client
        .from(tabela)
        .update(alteracoes)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },

    async remover(id) {
      const client = getSupabaseClient();
      const { error } = await client.from(tabela).delete().eq('id', id);
      if (error) throw error;
    },
  };
}

export const clientesService = createTableRepository(
  TABELAS.CLIENTES,
  ESTRUTURA_BANCO[TABELAS.CLIENTES]
);

export const servicosService = createTableRepository(
  TABELAS.SERVICOS,
  ESTRUTURA_BANCO[TABELAS.SERVICOS]
);

export const produtosEstoqueService = createTableRepository(
  TABELAS.PRODUTOS_ESTOQUE,
  ESTRUTURA_BANCO[TABELAS.PRODUTOS_ESTOQUE]
);

export const agendamentosService = createTableRepository(
  TABELAS.AGENDAMENTOS,
  ESTRUTURA_BANCO[TABELAS.AGENDAMENTOS]
);

export const vendasService = createTableRepository(
  TABELAS.VENDAS,
  ESTRUTURA_BANCO[TABELAS.VENDAS]
);
