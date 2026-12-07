export { Dashboard } from './Dashboard';

/**
 * Registro das páginas do Studio Luz & Stylo - Gestão do Salão.
 */
export const PAGINAS_PLANEJADAS = Object.freeze([
  { id: 'dashboard', caminho: '/', titulo: 'Dashboard', implementada: true },
  { id: 'clientes', caminho: '/clientes', titulo: 'Clientes', implementada: false },
  { id: 'servicos', caminho: '/servicos', titulo: 'Serviços', implementada: false },
  { id: 'produtos_estoque', caminho: '/estoque', titulo: 'Produtos e Estoque', implementada: false },
  { id: 'agendamentos', caminho: '/agendamentos', titulo: 'Agendamentos', implementada: false },
  { id: 'vendas', caminho: '/vendas', titulo: 'Vendas', implementada: false },
]);
