import { BRAND } from '../constants/brand';
import { useDatabaseConfig, useOnlineStatus } from '../hooks';
import { formatarDataCompleta } from '../utils/formatters';
import { IconRefresh, IconSparkles } from './Icons';

const MODULOS_NAVEGACAO = [
  { id: 'dashboard', titulo: 'Dashboard', ativo: true },
  { id: 'clientes', titulo: 'Clientes', ativo: false },
  { id: 'servicos', titulo: 'Serviços', ativo: false },
  { id: 'produtos_estoque', titulo: 'Estoque', ativo: false },
  { id: 'agendamentos', titulo: 'Agendamentos', ativo: false },
  { id: 'vendas', titulo: 'Vendas', ativo: false },
];

/**
 * Cabeçalho institucional preto e dourado do Studio Luz & Stylo.
 */
export function SalonHeader({ carregando, onAtualizar }) {
  const isOnline = useOnlineStatus();
  const { isConfigured } = useDatabaseConfig();

  return (
    <header className="border-b border-salon-gold/25 bg-salon-surface/90 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 border-salon-gold bg-salon-black font-display text-lg font-bold tracking-wider text-salon-gold shadow-lg shadow-salon-gold/10">
              L&amp;S
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="font-display text-2xl font-bold tracking-wide text-salon-gold sm:text-3xl">
                  {BRAND.nome}
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full border border-salon-gold/35 bg-salon-gold/10 px-3 py-0.5 text-[11px] font-medium uppercase tracking-wider text-salon-gold-light">
                  <IconSparkles className="h-3 w-3" />
                  {BRAND.experiencia}
                </span>
              </div>
              <p className="mt-0.5 text-sm italic text-salon-ivory/80">
                &ldquo;{BRAND.slogan}&rdquo;
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-lg border border-salon-border bg-salon-black/70 px-3 py-1.5 text-xs text-salon-muted">
              {formatarDataCompleta()}
            </span>

            <span
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium ${
                isOnline
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                  : 'border-amber-500/30 bg-amber-500/10 text-amber-300'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  isOnline ? 'bg-emerald-400' : 'bg-amber-400'
                }`}
              />
              {isOnline ? 'Online' : 'Offline (PWA)'}
            </span>

            <span
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
                isConfigured
                  ? 'border-salon-gold/35 bg-salon-gold/10 text-salon-gold-light'
                  : 'border-salon-border bg-salon-elevated text-salon-muted'
              }`}
            >
              {isConfigured ? 'Supabase Conectado' : 'Modo Demonstração'}
            </span>

            <button
              type="button"
              onClick={onAtualizar}
              disabled={carregando}
              className="inline-flex items-center gap-2 rounded-lg border border-salon-gold/50 bg-salon-gold/15 px-3.5 py-1.5 text-xs font-semibold text-salon-gold-light transition hover:bg-salon-gold/25 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <IconRefresh
                className={`h-3.5 w-3.5 ${carregando ? 'animate-spin' : ''}`}
              />
              {carregando ? 'Atualizando...' : 'Atualizar'}
            </button>
          </div>
        </div>

        <nav
          aria-label="Módulos do sistema"
          className="mt-5 flex items-center gap-2 overflow-x-auto pb-1"
        >
          {MODULOS_NAVEGACAO.map((modulo) => (
            <span
              key={modulo.id}
              aria-current={modulo.ativo ? 'page' : undefined}
              title={
                modulo.ativo
                  ? 'Tela atual'
                  : `${modulo.titulo} (em construção)`
              }
              className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-medium transition ${
                modulo.ativo
                  ? 'border border-salon-gold bg-salon-gold text-salon-black font-semibold shadow-sm shadow-salon-gold/30'
                  : 'border border-salon-border bg-salon-black/50 text-salon-muted/70'
              }`}
            >
              {modulo.titulo}
            </span>
          ))}
        </nav>
      </div>
    </header>
  );
}
