import { REGRAS_CONSUMO_SERVICOS } from '../constants/salon.js';

const BAIXAS_STORAGE_KEY = 'studio_luz_stylo_baixas_v1';
let baixasMemoriaFallback = {};

/**
 * Remove acentos e converte o texto para minúsculas para comparação flexível.
 */
function normalizarTexto(texto) {
  return String(texto || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/**
 * Lê o mapa de baixas já aplicadas por agendamento (evita baixa duplicada).
 */
function lerMapaBaixas() {
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      const bruto = window.localStorage.getItem(BAIXAS_STORAGE_KEY);
      if (bruto) {
        return JSON.parse(bruto);
      }
    } catch {
      // Usa memória caso o localStorage não esteja disponível
    }
  }
  return baixasMemoriaFallback;
}

/**
 * Persiste o mapa de baixas aplicadas por agendamento.
 */
function salvarMapaBaixas(mapa) {
  baixasMemoriaFallback = mapa;
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(BAIXAS_STORAGE_KEY, JSON.stringify(mapa));
    } catch {
      // Ignora erro de cota no armazenamento local
    }
  }
}

/**
 * Verifica se um produto ativo atingiu ou ficou abaixo do seu estoque mínimo.
 */
export function estaComEstoqueBaixo(produto) {
  if (!produto || typeof produto !== 'object') return false;
  if (produto.ativo === false) return false;

  const quantidadeAtual = Number(produto.quantidade_atual ?? 0);
  const estoqueMinimo = Number(produto.estoque_minimo ?? 0);

  if (!Number.isFinite(quantidadeAtual) || !Number.isFinite(estoqueMinimo)) {
    return false;
  }

  return quantidadeAtual <= estoqueMinimo;
}

/**
 * Filtra os produtos ativos com estoque baixo ou esgotado e ordena por criticidade.
 * Produtos esgotados (saldo 0) e com maior déficit aparecem primeiro.
 */
export function verificarEstoqueBaixo(produtos = []) {
  if (!Array.isArray(produtos)) {
    throw new Error('A lista de produtos deve ser um array válido.');
  }

  return produtos
    .filter((produto) => estaComEstoqueBaixo(produto))
    .sort((a, b) => {
      const qtdA = Number(a.quantidade_atual ?? 0);
      const qtdB = Number(b.quantidade_atual ?? 0);
      const minA = Number(a.estoque_minimo ?? 0);
      const minB = Number(b.estoque_minimo ?? 0);

      // Produtos esgotados (0) têm prioridade máxima de reposição
      if ((qtdA === 0) !== (qtdB === 0)) {
        return qtdA === 0 ? -1 : 1;
      }

      const deficitA = qtdA - minA;
      const deficitB = qtdB - minB;
      if (deficitA !== deficitB) {
        return deficitA - deficitB;
      }

      return String(a.nome || '').localeCompare(String(b.nome || ''), 'pt-BR');
    });
}

/**
 * Retorna os itens de estoque vinculados a um agendamento já baixado.
 */
export function obterBaixasRegistradasAgendamento(agendamentoId) {
  if (!agendamentoId) return [];
  const mapa = lerMapaBaixas();
  return mapa[agendamentoId] || [];
}

/**
 * Registra localmente as baixas de estoque realizadas para um agendamento.
 */
export function salvarBaixasRegistradasAgendamento(agendamentoId, baixas) {
  if (!agendamentoId) return;
  const mapa = lerMapaBaixas();
  if (!baixas || baixas.length === 0) {
    delete mapa[agendamentoId];
  } else {
    mapa[agendamentoId] = baixas;
  }
  salvarMapaBaixas(mapa);
}

/**
 * Indica se o status do agendamento deve manter os produtos baixados do estoque.
 */
export function statusConsomeEstoque(status) {
  return status !== 'cancelado' && status !== 'nao_compareceu';
}

/**
 * Identifica quais categorias e quantidades devem ser baixadas para um serviço.
 * Exemplo: "Mechas" retorna Pó Descolorante (1) e Oxigenada (1).
 */
export function obterRegrasConsumoPorServico(servico) {
  const nomeServico = normalizarTexto(
    typeof servico === 'string' ? servico : servico?.nome
  );
  if (!nomeServico) return [];

  const mapaCategorias = new Map();

  for (const regra of REGRAS_CONSUMO_SERVICOS) {
    const corresponde = regra.palavrasChave.some((palavra) =>
      nomeServico.includes(normalizarTexto(palavra))
    );
    if (!corresponde) continue;

    for (const item of regra.itens) {
      const atual = mapaCategorias.get(item.categoria) || 0;
      mapaCategorias.set(item.categoria, Math.max(atual, item.quantidade));
    }
  }

  return Array.from(mapaCategorias.entries()).map(([categoria, quantidade]) => ({
    categoria,
    quantidade,
  }));
}

/**
 * Seleciona o produto mais adequado no estoque para uma categoria requerida,
 * priorizando correspondência exata de categoria antes de fallback pelo nome.
 */
function selecionarProdutoPorCategoria(categoria, produtosAtivos) {
  const categoriaAlvo = normalizarTexto(categoria);

  const ativos = produtosAtivos.filter((produto) => produto?.ativo !== false);

  // Prioridade 1: produtos cuja categoria corresponde exatamente à solicitada
  const exatos = ativos.filter(
    (produto) => normalizarTexto(produto.categoria) === categoriaAlvo
  );

  // Prioridade 2: fallback pelo nome apenas se não houver categoria exata cadastrada
  const candidatos =
    exatos.length > 0
      ? exatos
      : ativos.filter((produto) =>
          normalizarTexto(produto.nome).includes(categoriaAlvo)
        );

  if (candidatos.length === 0) return null;

  return [...candidatos].sort(
    (a, b) => Number(b.quantidade_atual || 0) - Number(a.quantidade_atual || 0)
  )[0];
}

/**
 * Resolve uma origem (serviço, item único ou lista de itens) em solicitações de baixa.
 */
function resolverSolicitacoesBaixa(origem) {
  if (typeof origem === 'string') {
    return obterRegrasConsumoPorServico(origem);
  }

  if (Array.isArray(origem)) {
    return origem;
  }

  if (origem && typeof origem === 'object') {
    if (
      'produtoId' in origem ||
      ('id' in origem && !('nome' in origem)) ||
      ('categoria' in origem && ('quantidade' in origem || !('nome' in origem)))
    ) {
      return [origem];
    }

    if ('nome' in origem) {
      return obterRegrasConsumoPorServico(origem);
    }
  }

  throw new Error('Origem inválida para baixa automática de estoque.');
}

/**
 * Realiza a baixa de estoque de forma pura e atômica sobre uma lista de produtos.
 * Aceita o nome/objeto de um serviço ou itens explícitos ({ produtoId, categoria, quantidade }).
 * Quando permitirEstoqueZero é true (ex.: vendas), não bloqueia se o saldo estiver zerado.
 */
export function baixarEstoque(
  produtos,
  origem,
  { permitirEstoqueZero = false } = {}
) {
  if (!Array.isArray(produtos)) {
    throw new Error('A lista de produtos para baixa deve ser um array válido.');
  }

  const solicitacoes = resolverSolicitacoesBaixa(origem);
  const copiaProdutos = produtos.map((produto) => ({ ...produto }));
  const baixas = [];
  const avisosEstoqueBaixo = [];

  for (const solicitacao of solicitacoes) {
    const quantidade = Number(solicitacao?.quantidade ?? 1);
    if (
      !Number.isFinite(quantidade) ||
      !Number.isInteger(quantidade) ||
      quantidade <= 0
    ) {
      throw new Error(
        'A quantidade informada para baixa de estoque deve ser um inteiro positivo.'
      );
    }

    let produtoAlvo;

    if (solicitacao.produtoId || solicitacao.id) {
      const alvoId = solicitacao.produtoId || solicitacao.id;
      produtoAlvo = copiaProdutos.find(
        (p) => p.id === alvoId && p.ativo !== false
      );
      if (!produtoAlvo) {
        if (permitirEstoqueZero) {
          avisosEstoqueBaixo.push(
            `Produto "${alvoId}" não encontrado no estoque (venda liberada com aviso).`
          );
          continue;
        }
        throw new Error(
          `Produto "${alvoId}" não encontrado ou inativo no estoque.`
        );
      }
    } else if (solicitacao.categoria) {
      produtoAlvo = selecionarProdutoPorCategoria(
        solicitacao.categoria,
        copiaProdutos
      );
      if (!produtoAlvo) {
        if (permitirEstoqueZero) {
          avisosEstoqueBaixo.push(
            `Nenhum produto cadastrado na categoria "${solicitacao.categoria}".`
          );
          continue;
        }
        throw new Error(
          `Nenhum produto ativo encontrado na categoria "${solicitacao.categoria}" para dar baixa automática.`
        );
      }
    } else {
      throw new Error(
        'Informe produtoId ou categoria para realizar a baixa de estoque.'
      );
    }

    const disponivel = Number(produtoAlvo.quantidade_atual ?? 0);
    if (!Number.isFinite(disponivel)) {
      throw new Error(`Saldo inválido para o produto "${produtoAlvo.nome}".`);
    }

    if (!permitirEstoqueZero && disponivel < quantidade) {
      const etiquetaCategoria =
        produtoAlvo.categoria || solicitacao.categoria || 'Estoque';
      throw new Error(
        `Estoque insuficiente para "${produtoAlvo.nome}" (${etiquetaCategoria}): disponível ${disponivel} ${produtoAlvo.unidade || 'un'}, necessário ${quantidade}.`
      );
    }

    const quantidadeBaixada = permitirEstoqueZero
      ? Math.min(Math.max(0, disponivel), quantidade)
      : quantidade;
    const novaQuantidade = Math.max(0, disponivel - quantidadeBaixada);
    produtoAlvo.quantidade_atual = novaQuantidade;

    const estoqueMinimo = Number(produtoAlvo.estoque_minimo ?? 0);
    const estoqueZerado = disponivel < quantidade || novaQuantidade === 0;
    const atingiuEstoqueBaixo = novaQuantidade <= estoqueMinimo || estoqueZerado;

    if (atingiuEstoqueBaixo) {
      avisosEstoqueBaixo.push(
        disponivel === 0
          ? `${produtoAlvo.nome}: saldo 0 ${produtoAlvo.unidade || 'un'}`
          : `${produtoAlvo.nome}: restam ${novaQuantidade} ${produtoAlvo.unidade || 'un'} (mín. ${estoqueMinimo})`
      );
    }

    baixas.push({
      produtoId: produtoAlvo.id,
      nome: produtoAlvo.nome,
      categoria: produtoAlvo.categoria || solicitacao.categoria || 'Outros',
      unidade: produtoAlvo.unidade || 'un',
      quantidadeBaixada,
      quantidadeAnterior: disponivel,
      novaQuantidade,
      estoqueMinimo,
      estoqueZerado,
      atingiuEstoqueBaixo,
    });
  }

  return {
    produtosAtualizados: copiaProdutos,
    baixas,
    avisosEstoqueBaixo,
    alertasEstoqueBaixo: verificarEstoqueBaixo(copiaProdutos),
  };
}

/**
 * Simula e valida os produtos que serão baixados para um serviço sem alterar o banco.
 */
export function planejarBaixaEstoqueServico(
  servico,
  produtosAtivos = [],
  { permitirEstoqueZero = false } = {}
) {
  const regras = obterRegrasConsumoPorServico(servico);
  if (regras.length === 0) {
    return {
      possuiRegras: false,
      podeBaixar: true,
      temEstoqueBaixo: false,
      itensPlanejados: [],
      avisosEstoqueBaixo: [],
      erros: [],
    };
  }

  try {
    const resultado = baixarEstoque(produtosAtivos, regras, {
      permitirEstoqueZero,
    });
    const temEstoqueBaixo =
      resultado.avisosEstoqueBaixo.length > 0 ||
      resultado.baixas.some(
        (item) => item.atingiuEstoqueBaixo || item.quantidadeAnterior === 0
      );

    return {
      possuiRegras: true,
      podeBaixar: true,
      temEstoqueBaixo,
      itensPlanejados: resultado.baixas,
      avisosEstoqueBaixo: resultado.avisosEstoqueBaixo,
      erros: [],
    };
  } catch (err) {
    return {
      possuiRegras: true,
      podeBaixar: false,
      temEstoqueBaixo: true,
      itensPlanejados: [],
      avisosEstoqueBaixo: [],
      erros: [err?.message || 'Erro ao validar baixa de estoque.'],
    };
  }
}

/**
 * Executa a baixa automática de estoque para um serviço com rollback em caso de falha.
 */
export async function executarBaixaEstoqueServico({
  servico,
  produtosEstoqueService,
  permitirEstoqueZero = false,
}) {
  const produtosAtivos = await produtosEstoqueService.listar({
    filtros: { ativo: true },
  });

  const { baixas } = baixarEstoque(produtosAtivos, servico, {
    permitirEstoqueZero,
  });
  const itensParaAtualizar = baixas.filter(
    (item) => item.quantidadeBaixada > 0
  );
  if (itensParaAtualizar.length === 0) {
    return [];
  }

  const baixasEfetuadas = [];
  try {
    for (const item of itensParaAtualizar) {
      await produtosEstoqueService.atualizar(item.produtoId, {
        quantidade_atual: item.novaQuantidade,
      });
      baixasEfetuadas.push(item);
    }
    return baixasEfetuadas;
  } catch (err) {
    // Reverte eventuais baixas parciais para manter consistência
    for (const efetuada of baixasEfetuadas) {
      try {
        await produtosEstoqueService.atualizar(efetuada.produtoId, {
          quantidade_atual: efetuada.quantidadeAnterior,
        });
      } catch {
        // Ignora erro secundário durante rollback
      }
    }
    throw new Error(
      err?.message || 'Falha ao atualizar o saldo dos produtos no estoque.',
      { cause: err }
    );
  }
}

/**
 * Estorna ao estoque os produtos previamente baixados de um agendamento cancelado ou excluído.
 */
export async function estornarBaixasEstoque({
  baixas,
  produtosEstoqueService,
}) {
  if (!baixas || baixas.length === 0) return [];

  const produtosAtivos = await produtosEstoqueService.listar({
    filtros: { ativo: true },
  });

  const estornados = [];
  for (const baixa of baixas) {
    const produtoAtual = produtosAtivos.find((p) => p.id === baixa.produtoId);
    if (!produtoAtual) continue;

    const quantidadeAtualizada =
      Number(produtoAtual.quantidade_atual || 0) +
      Number(baixa.quantidadeBaixada || 0);

    await produtosEstoqueService.atualizar(produtoAtual.id, {
      quantidade_atual: quantidadeAtualizada,
    });

    estornados.push({
      ...baixa,
      novaQuantidade: quantidadeAtualizada,
    });
  }

  return estornados;
}
