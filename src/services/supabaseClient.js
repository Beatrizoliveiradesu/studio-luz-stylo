import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env?.VITE_SUPABASE_URL?.trim() || '';
const supabaseAnonKey = import.meta.env?.VITE_SUPABASE_ANON_KEY?.trim() || '';

const isPlaceholderUrl =
  !supabaseUrl || supabaseUrl.includes('seu-projeto.supabase.co');
const isPlaceholderKey =
  !supabaseAnonKey || supabaseAnonKey === 'sua-chave-anon-publica';

/** Indica se as variáveis de ambiente do Supabase foram configuradas. */
export const isSupabaseConfigured = !isPlaceholderUrl && !isPlaceholderKey;

/**
 * Instância compartilhada do cliente Supabase.
 * Permanece null enquanto as credenciais não forem definidas no .env.
 */
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null;

/**
 * Retorna o cliente Supabase configurado ou lança um erro descritivo.
 */
export function getSupabaseClient() {
  if (!supabase) {
    throw new Error(
      'Supabase não configurado. Copie .env.example para .env e informe VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY.'
    );
  }
  return supabase;
}
