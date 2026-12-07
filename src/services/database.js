import { demoStore } from './demoStore';
import { getSupabaseClient, isSupabaseConfigured } from './supabaseClient';
import { SERVICOS_INICIAIS_PADRAO } from '../constants/salon';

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
    selectPadrao:
      '*, cliente:clientes(id, nome, telefone), servico:servicos(id, nome, categoria, duracao_minutos, preco)',
  },
  [TABELAS.VENDAS]: {
    tabela: TABELAS.VENDAS,
    ordemPadrao: 'data_venda',
    ascendente: false,
  },
});

function traduzirErroSupabase(error) {
  if (error?.code === '23503') {
    return new Error(
      'Não é possível excluir este registro pois existem atendimentos ou vendas vinculados a ele.'
    );
  }
  if (error?.code === '23505') {
    return new Error('Já existe um registro cadastrado com este código/SKU.');
  }
  return error;
}

/**
 * Cria um repositório CRUD para qualquer tabela (Supabase ou Modo Demonstração).
 */
export function createTableRepository(
  tabela,
  { ordemPadrao = 'created_at', ascendente = true, selectPadrao = '*' } = {}
) {
  return {
    tabela,

    async listar({
      ordem = ordemPadrao,
      ascending = ascendente,
      filtros = {},
    } = {}) {
      if (!isSupabaseConfigured) {
        return demoStore.listarTabela(tabela, { ordem, ascending, filtros });
      }

      const client = getSupabaseClient();
      let query = client
        .from(tabela)
        .select(selectPadrao)
        .order(ordem, { ascending });

      for (const [coluna, valor] of Object.entries(filtros)) {
        if (valor !== undefined && valor !== null && valor !== '') {
          query = query.eq(coluna, valor);
        }
      }

      const { data, error } = await query;
      if (error) throw traduzirErroSupabase(error);
      return data ?? [];
    },

    async buscarPorId(id) {
      if (!isSupabaseConfigured) {
        return demoStore.buscarPorId(tabela, id);
      }

      const client = getSupabaseClient();
      const { data, error } = await client
        .from(tabela)
        .select(selectPadrao)
        .eq('id', id)
        .single();

      if (error) throw traduzirErroSupabase(error);
      return data;
    },

    async criar(registro) {
      if (!isSupabaseConfigured) {
        return demoStore.criar(tabela, registro);
      }

      const client = getSupabaseClient();
      const { data, error } = await client
        .from(tabela)
        .insert(registro)
        .select(selectPadrao)
        .single();

      if (error) throw traduzirErroSupabase(error);
      return data;
    },

    async atualizar(id, alteracoes) {
      if (!isSupabaseConfigured) {
        return demoStore.atualizar(tabela, id, alteracoes);
      }

      const client = getSupabaseClient();
      const { data, error } = await client
        .from(tabela)
        .update(alteracoes)
        .eq('id', id)
        .select(selectPadrao)
        .single();

      if (error) throw traduzirErroSupabase(error);
      return data;
    },

    async remover(id) {
      if (!isSupabaseConfigured) {
        demoStore.remover(tabela, id);
        return;
      }

      const client = getSupabaseClient();
      const { error } = await client.from(tabela).delete().eq('id', id);
      if (error) throw traduzirErroSupabase(error);
    },
  };
}

export const clientesService = createTableRepository(
  TABELAS.CLIENTES,
  ESTRUTURA_BANCO[TABELAS.CLIENTES]
);

export const servicosService = {
  ...createTableRepository(TABELAS.SERVICOS, ESTRUTURA_BANCO[TABELAS.SERVICOS]),

  async cadastrarServicosPadrao() {
    if (!isSupabaseConfigured) {
      return demoStore.listarTabela(TABELAS.SERVICOS, {
        ordem: 'nome',
        ascending: true,
      });
    }
    const client = getSupabaseClient();
    const { data, error } = await client
      .from(TABELAS.SERVICOS)
      .insert(SERVICOS_INICIAIS_PADRAO.map((s) => ({ ...s, ativo: true })))
      .select('*')
      .order('nome', { ascending: true });

    if (error) throw traduzirErroSupabase(error);
    return data ?? [];
  },
};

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
