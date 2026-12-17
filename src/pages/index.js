export { Dashboard } from './Dashboard';
export { Estoque } from './Estoque';
export { Clientes } from './Clientes';
export { Agendamentos } from './Agendamentos';
export { Vendas } from './Vendas';

/**
 * Registro das páginas do Studio Luz & Stylo - Gestão do Salão.
 */
export const PAGINAS_PLANEJADAS = Object.freeze([
  { id: 'dashboard', caminho: '/', titulo: 'Dashboard', implementada: true },
  { id: 'clientes', caminho: '/clientes', titulo: 'Clientes', implementada: true },
  { id: 'servicos', caminho: '/servicos', titulo: 'Serviços', implementada: false },
  { id: 'produtos_estoque', caminho: '/estoque', titulo: 'Produtos e Estoque', implementada: true },
  { id: 'agendamentos', caminho: '/agendamentos', titulo: 'Agendamentos', implementada: true },
  { id: 'vendas', caminho: '/vendas', titulo: 'Vendas', implementada: true },
]);
