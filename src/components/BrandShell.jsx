import { BRAND } from '../constants/brand';
import { useDatabaseConfig, useOnlineStatus } from '../hooks';

/**
 * Shell inicial mínimo da identidade visual (sem telas de negócio implementadas).
 */
export function BrandShell() {
  const isOnline = useOnlineStatus();
  const { isConfigured, tabelas } = useDatabaseConfig();

  return (
    <main className="min-h-screen bg-salon-black text-salon-ivory flex items-center justify-center p-6">
      <section className="w-full max-w-xl rounded-2xl border border-salon-gold/40 bg-salon-surface p-8 text-center shadow-2xl shadow-black/70">
        <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full border-2 border-salon-gold bg-salon-black font-display text-2xl font-bold tracking-wider text-salon-gold">
          L&amp;S
        </div>

        <p className="mb-2 inline-block rounded-full border border-salon-gold/30 bg-salon-gold/10 px-4 py-1 text-xs font-medium uppercase tracking-widest text-salon-gold-light">
          {BRAND.experiencia}
        </p>

        <h1 className="font-display text-3xl font-bold tracking-wide text-salon-gold sm:text-4xl">
          {BRAND.nome}
        </h1>

        <p className="mt-2 text-base italic text-salon-ivory/90">
          &ldquo;{BRAND.slogan}&rdquo;
        </p>

        <div className="mt-6 rounded-xl border border-salon-border bg-salon-elevated/70 p-4 text-left text-xs text-salon-muted space-y-2">
          <p className="font-semibold uppercase tracking-wider text-salon-gold-light">
            Estrutura Inicial Pronta
          </p>
          <p>
            Conexão: <span className="text-salon-ivory">{isOnline ? 'Online' : 'Offline (PWA)'}</span>
          </p>
          <p>
            Supabase:{' '}
            <span className="text-salon-ivory">
              {isConfigured ? 'Configurado' : 'Aguardando variáveis no .env'}
            </span>
          </p>
          <p>
            Tabelas previstas:{' '}
            <span className="text-salon-ivory">{tabelas.join(', ')}</span>
          </p>
        </div>
      </section>
    </main>
  );
}
