export {
  supabase,
  isSupabaseConfigured,
  getSupabaseClient,
} from './supabaseClient.js';

export {
  TABELAS,
  ESTRUTURA_BANCO,
  createTableRepository,
  clientesService,
  servicosService,
  produtosEstoqueService,
  agendamentosService,
  vendasService,
} from './database.js';

export { buscarDadosDashboard } from './dashboardService.js';

export {
  obterRegrasConsumoPorServico,
  planejarBaixaEstoqueServico,
  obterBaixasRegistradasAgendamento,
  baixarEstoque,
  verificarEstoqueBaixo,
  estaComEstoqueBaixo,
} from './estoqueConsumoService.js';

export {
  calcularTotalVenda,
  calcularRepasseVenda,
} from './vendasCalculos.js';
