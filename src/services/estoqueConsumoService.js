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
 * Seleciona o produto mais adequado no estoque para uma categoria requerida.
 */
function selecionarProdutoPorCategoria(categoria, produtosAtivos) {
  const categoriaAlvo = normalizarTexto(categoria);

  const candidatos = produtosAtivos.filter((produto) => {
    if (produto.ativo === false) return false;
    const catProd = normalizarTexto(produto.categoria);
    const nomeProd = normalizarTexto(produto.nome);
    return catProd === categoriaAlvo || nomeProd.includes(categoriaAlvo);
  });

  if (candidatos.length === 0) return null;

  // Prioriza o item com maior saldo disponível para evitar falso bloqueio se outra marca estiver zerada
  return [...candidatos].sort(
    (a, b) => Number(b.quantidade_atual || 0) - Number(a.quantidade_atual || 0)
  )[0];
}

/**
 * Simula e valida os produtos que serão baixados para um serviço sem alterar o banco.
 */
export function planejarBaixaEstoqueServico(servico, produtosAtivos = []) {
  const regras = obterRegrasConsumoPorServico(servico);
  const itensPlanejados = [];
  const erros = [];

  for (const regra of regras) {
    const produto = selecionarProdutoPorCategoria(
      regra.categoria,
      produtosAtivos
    );

    if (!produto) {
      erros.push(
        `Nenhum produto ativo encontrado na categoria "${regra.categoria}" para dar baixa automática.`
      );
      continue;
    }

    const disponivel = Number(produto.quantidade_atual || 0);
    if (disponivel < regra.quantidade) {
      erros.push(
        `Estoque insuficiente para "${produto.nome}" (${regra.categoria}): disponível ${disponivel} ${produto.unidade || 'un'}, necessário ${regra.quantidade}.`
      );
      continue;
    }

    const novaQuantidade = disponivel - regra.quantidade;
    itensPlanejados.push({
      produtoId: produto.id,
      nome: produto.nome,
      categoria: produto.categoria || regra.categoria,
      unidade: produto.unidade || 'un',
      quantidadeBaixada: regra.quantidade,
      quantidadeAnterior: disponivel,
      novaQuantidade,
      estoqueMinimo: Number(produto.estoque_minimo || 0),
      atingiuEstoqueBaixo: novaQuantidade <= Number(produto.estoque_minimo || 0),
    });
  }

  return {
    possuiRegras: regras.length > 0,
    podeBaixar: erros.length === 0,
    itensPlanejados,
    erros,
  };
}

/**
 * Executa a baixa automática de estoque para um serviço com rollback em caso de falha.
 */
export async function executarBaixaEstoqueServico({
  servico,
  produtosEstoqueService,
}) {
  const produtosAtivos = await produtosEstoqueService.listar({
    filtros: { ativo: true },
  });

  const plano = planejarBaixaEstoqueServico(servico, produtosAtivos);
  if (!plano.podeBaixar) {
    throw new Error(plano.erros.join(' '));
  }

  if (plano.itensPlanejados.length === 0) {
    return [];
  }

  const baixasEfetuadas = [];
  try {
    for (const item of plano.itensPlanejados) {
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
