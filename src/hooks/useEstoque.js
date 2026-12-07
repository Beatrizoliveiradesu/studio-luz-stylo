import { useCallback } from 'react';
import { produtosEstoqueService } from '../services';
import { useCrudResource } from './useCrudResource';

const FILTROS_ATIVOS = { ativo: true };

/**
 * Hook CRUD para gestão dos produtos de estoque do salão.
 */
export function useEstoque() {
  const crud = useCrudResource(produtosEstoqueService, {
    filtros: FILTROS_ATIVOS,
  });

  /** Incrementa ou decrementa rapidamente o saldo atual de um produto. */
  const ajustarQuantidade = useCallback(
    async (produto, delta) => {
      const novaQuantidade = Math.max(
        0,
        Number(produto.quantidade_atual || 0) + delta
      );
      if (novaQuantidade === Number(produto.quantidade_atual)) {
        return produto;
      }
      return crud.atualizar(produto.id, { quantidade_atual: novaQuantidade });
    },
    [crud]
  );

  return {
    produtos: crud.itens,
    carregando: crud.carregando,
    salvando: crud.salvando,
    erro: crud.erro,
    limparErro: crud.limparErro,
    recarregar: crud.recarregar,
    criarProduto: crud.criar,
    atualizarProduto: crud.atualizar,
    removerProduto: crud.remover,
    ajustarQuantidade,
  };
}
