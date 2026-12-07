export {
  supabase,
  isSupabaseConfigured,
  getSupabaseClient,
} from './supabaseClient';

export {
  TABELAS,
  ESTRUTURA_BANCO,
  createTableRepository,
  clientesService,
  servicosService,
  produtosEstoqueService,
  agendamentosService,
  vendasService,
} from './database';

export { buscarDadosDashboard } from './dashboardService';

export {
  obterRegrasConsumoPorServico,
  planejarBaixaEstoqueServico,
  obterBaixasRegistradasAgendamento,
} from './estoqueConsumoService';
