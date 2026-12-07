import { clientesService } from '../services';
import { useCrudResource } from './useCrudResource';

const FILTROS_ATIVOS = { ativo: true };

/**
 * Hook CRUD para cadastro e histórico das clientes do salão.
 */
export function useClientes() {
  const crud = useCrudResource(clientesService, {
    filtros: FILTROS_ATIVOS,
  });

  return {
    clientes: crud.itens,
    carregando: crud.carregando,
    salvando: crud.salvando,
    erro: crud.erro,
    limparErro: crud.limparErro,
    recarregar: crud.recarregar,
    criarCliente: crud.criar,
    atualizarCliente: crud.atualizar,
    removerCliente: crud.remover,
  };
}
