import { demoStore } from './demoStore.js';
import {
  baixarEstoque,
  estornarBaixasEstoque,
  executarBaixaEstoqueServico,
  obterBaixasRegistradasAgendamento,
  salvarBaixasRegistradasAgendamento,
  statusConsomeEstoque,
} from './estoqueConsumoService.js';
import { calcularRepasseVenda, calcularTotalVenda } from './vendasCalculos.js';
import { getSupabaseClient, isSupabaseConfigured } from './supabaseClient.js';
import { SERVICOS_INICIAIS_PADRAO } from '../constants/salon.js';
import { obterHojeInput } from '../utils/formatters.js';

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
    selectPadrao:
      '*, cliente:clientes(id, nome, telefone), servico:servicos(id, nome, categoria)',
  },
});

/**
 * Converte códigos de erro técnicos do PostgreSQL/Supabase para mensagens amigáveis.
 */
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

    /** Lista registros da tabela com ordenação e filtros opcionais. */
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

    /** Busca um único registro pelo identificador UUID/string. */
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

    /** Insere um novo registro na tabela e retorna o item salvo. */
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

    /** Atualiza parcialmente um registro existente pelo identificador. */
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

    /** Exclui um registro pelo identificador. */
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

const servicosBase = createTableRepository(
  TABELAS.SERVICOS,
  ESTRUTURA_BANCO[TABELAS.SERVICOS]
);

export const servicosService = {
  ...servicosBase,

  /** Insere os serviços básicos do salão caso a tabela servicos esteja vazia. */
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

const agendamentosBase = createTableRepository(
  TABELAS.AGENDAMENTOS,
  ESTRUTURA_BANCO[TABELAS.AGENDAMENTOS]
);

export const agendamentosService = {
  ...agendamentosBase,

  /**
   * Cria um agendamento e realiza automaticamente a baixa dos produtos correspondentes no estoque.
   */
  async criar(registro) {
    const servico = await servicosService.buscarPorId(registro.servico_id);
    const deveBaixar = statusConsomeEstoque(registro.status || 'agendado');
    let baixasRealizadas = [];

    if (deveBaixar) {
      baixasRealizadas = await executarBaixaEstoqueServico({
        servico,
        produtosEstoqueService,
      });
    }

    try {
      const criado = await agendamentosBase.criar(registro);
      if (baixasRealizadas.length > 0) {
        salvarBaixasRegistradasAgendamento(criado.id, baixasRealizadas);
      }
      return {
        ...criado,
        _baixasEstoque: baixasRealizadas,
      };
    } catch (err) {
      if (baixasRealizadas.length > 0) {
        await estornarBaixasEstoque({
          baixas: baixasRealizadas,
          produtosEstoqueService,
        });
      }
      throw err;
    }
  },

  /**
   * Atualiza um agendamento tratando baixa automática ou estorno quando o serviço/status muda.
   */
  async atualizar(id, alteracoes) {
    const anterior = await agendamentosBase.buscarPorId(id);
    const novoStatus = alteracoes.status ?? anterior.status;
    const novoServicoId = alteracoes.servico_id ?? anterior.servico_id;
    const baixasAnteriores = obterBaixasRegistradasAgendamento(id);

    const consomeAgora = statusConsomeEstoque(novoStatus);
    const mudouServico = novoServicoId !== anterior.servico_id;

    let estornosRealizados = [];

    // Caso 1: Cancelamento ou não comparecimento estorna os itens baixados anteriormente
    if (!consomeAgora && baixasAnteriores.length > 0) {
      const atualizado = await agendamentosBase.atualizar(id, alteracoes);
      estornosRealizados = await estornarBaixasEstoque({
        baixas: baixasAnteriores,
        produtosEstoqueService,
      });
      salvarBaixasRegistradasAgendamento(id, []);
      return {
        ...atualizado,
        _estornosEstoque: estornosRealizados,
      };
    }

    // Caso 2: Mudança de serviço em agendamento ativo ou reativação de agendamento cancelado
    if (consomeAgora && (mudouServico || !statusConsomeEstoque(anterior.status))) {
      const [novoServico, produtosAtivos] = await Promise.all([
        servicosService.buscarPorId(novoServicoId),
        produtosEstoqueService.listar({ filtros: { ativo: true } }),
      ]);

      // Valida a nova baixa sobre o saldo já considerando o estorno do serviço anterior antes de alterar o banco
      const mapaEstorno = new Map();
      for (const item of baixasAnteriores) {
        mapaEstorno.set(
          item.produtoId,
          (mapaEstorno.get(item.produtoId) || 0) + Number(item.quantidadeBaixada || 0)
        );
      }
      const produtosSimulados = produtosAtivos.map((produto) => ({
        ...produto,
        quantidade_atual:
          Number(produto.quantidade_atual || 0) +
          (mapaEstorno.get(produto.id) || 0),
      }));

      const { baixas: baixasPlanejadas } = baixarEstoque(
        produtosSimulados,
        novoServico
      );

      if (baixasAnteriores.length > 0) {
        estornosRealizados = await estornarBaixasEstoque({
          baixas: baixasAnteriores,
          produtosEstoqueService,
        });
      }

      const baixasRealizadas = await executarBaixaEstoqueServico({
        servico: novoServico,
        produtosEstoqueService,
      });

      try {
        const atualizado = await agendamentosBase.atualizar(id, alteracoes);
        salvarBaixasRegistradasAgendamento(id, baixasRealizadas);
        return {
          ...atualizado,
          _baixasEstoque: baixasRealizadas.length > 0 ? baixasRealizadas : baixasPlanejadas,
          _estornosEstoque: estornosRealizados,
        };
      } catch (err) {
        if (baixasRealizadas.length > 0) {
          await estornarBaixasEstoque({
            baixas: baixasRealizadas,
            produtosEstoqueService,
          });
        }
        throw err;
      }
    }

    return agendamentosBase.atualizar(id, alteracoes);
  },

  /**
   * Remove um agendamento e estorna os produtos caso tenham sido baixados previamente.
   */
  async remover(id) {
    const baixasAnteriores = obterBaixasRegistradasAgendamento(id);
    await agendamentosBase.remover(id);

    if (baixasAnteriores.length > 0) {
      await estornarBaixasEstoque({
        baixas: baixasAnteriores,
        produtosEstoqueService,
      });
      salvarBaixasRegistradasAgendamento(id, []);
    }
  },
};

const vendasBase = createTableRepository(
  TABELAS.VENDAS,
  ESTRUTURA_BANCO[TABELAS.VENDAS]
);

export const vendasService = {
  ...vendasBase,

  /**
   * Registra a venda de um serviço com cálculo de repasse (70%/30%) e baixa automática
   * de estoque sem bloquear caso o estoque esteja zerado.
   */
  async registrarVendaServico({
    cliente_id = null,
    agendamento_id = null,
    servico_id,
    quantidade = 1,
    valor_unitario,
    desconto = 0,
    quem_atendeu = null,
    forma_pagamento = 'pix',
    observacoes = null,
  }) {
    const valorUnitarioNum = Number(valor_unitario ?? 0);
    const descontoNum = Number(desconto ?? 0);
    const quantidadeNum = Number(quantidade ?? 1);
    const valorTotal = calcularTotalVenda({
      valor_unitario: valorUnitarioNum,
      quantidade: quantidadeNum,
      desconto: descontoNum,
    });
    const { valor_profissional, valor_salao } =
      calcularRepasseVenda(valorTotal);

    const servico = await servicosService.buscarPorId(servico_id);
    const baixasExistentes = agendamento_id
      ? obterBaixasRegistradasAgendamento(agendamento_id)
      : [];

    let baixasRealizadas = [];
    if (baixasExistentes.length === 0) {
      baixasRealizadas = await executarBaixaEstoqueServico({
        servico,
        produtosEstoqueService,
        permitirEstoqueZero: true,
      });
    }

    try {
      const vendaCriada = await vendasBase.criar({
        cliente_id: cliente_id || null,
        agendamento_id: agendamento_id || null,
        servico_id,
        tipo_item: 'servico',
        descricao: servico.nome,
        quantidade: quantidadeNum,
        valor_unitario: valorUnitarioNum,
        desconto: descontoNum,
        valor_total: valorTotal,
        quem_atendeu: quem_atendeu || null,
        valor_profissional,
        valor_salao,
        forma_pagamento,
        status_pagamento: 'pago',
        data_venda: new Date().toISOString(),
        observacoes: observacoes || null,
      });

      if (agendamento_id) {
        await agendamentosBase.atualizar(agendamento_id, {
          status: 'concluido',
        });
        if (baixasRealizadas.length > 0) {
          salvarBaixasRegistradasAgendamento(agendamento_id, baixasRealizadas);
        }
      }

      if (cliente_id) {
        await clientesService.atualizar(cliente_id, {
          ultima_visita: obterHojeInput(),
        });
      }

      return {
        ...vendaCriada,
        _baixasEstoque: baixasRealizadas,
        _baixaJaRealizadaNoAgendamento: baixasExistentes.length > 0,
      };
    } catch (err) {
      if (baixasRealizadas.length > 0) {
        await estornarBaixasEstoque({
          baixas: baixasRealizadas,
          produtosEstoqueService,
        });
      }
      throw err;
    }
  },
};
