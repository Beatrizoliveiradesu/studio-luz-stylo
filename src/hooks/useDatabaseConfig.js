import { TABELAS, isSupabaseConfigured } from '../services';

/**
 * Expõe o estado inicial de configuração do banco e a lista de tabelas previstas.
 */
export function useDatabaseConfig() {
  return {
    isConfigured: isSupabaseConfigured,
    tabelas: Object.values(TABELAS),
  };
}
