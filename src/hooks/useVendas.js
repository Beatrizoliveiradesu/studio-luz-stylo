import { useCallback } from 'react';
import { vendasService } from '../services';
import { useCrudResource } from './useCrudResource';

/**
 * Hook de listagem e gerenciamento de vendas do salão.
 */
export function useVendas() {
  const crud = useCrudResource(vendasService);

  /** Exclui uma venda registrada e sincroniza a lista local. */
  const removerVenda = useCallback(
    async (id) => crud.remover(id),
    [crud]
  );

  return {
    vendas: crud.itens,
    carregando: crud.carregando,
    salvando: crud.salvando,
    erro: crud.erro,
    limparErro: crud.limparErro,
    recarregar: crud.recarregar,
    removerVenda,
  };
}
