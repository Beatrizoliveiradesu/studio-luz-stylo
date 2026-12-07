import { useState } from 'react';
import { BRAND } from '../constants/brand';
import { useDatabaseConfig, useOnlineStatus, usePwaInstall } from '../hooks';
import { formatarDataCompleta } from '../utils/formatters';
import { IconCheck, IconDownload, IconSparkles } from './Icons';
import { ModalDialog } from './ModalDialog';

const MODULOS_NAVEGACAO = [
  { id: 'dashboard', titulo: 'Dashboard', disponivel: true },
  { id: 'agendamentos', titulo: 'Agendamentos', disponivel: true },
  { id: 'clientes', titulo: 'Clientes', disponivel: true },
  { id: 'produtos_estoque', titulo: 'Estoque', disponivel: true },
  { id: 'servicos', titulo: 'Serviços', disponivel: false },
  { id: 'vendas', titulo: 'Vendas', disponivel: false },
];

/**
 * Cabeçalho institucional preto e dourado com navegação e botão de instalação PWA.
 */
export function SalonHeader({ paginaAtual = 'dashboard', onNavegar }) {
  const isOnline = useOnlineStatus();
  const { isConfigured } = useDatabaseConfig();
  const { podeInstalar, jaInstalado, ehIos, instalando, instalarPwa } =
    usePwaInstall();
  const [modalIosAberto, setModalIosAberto] = useState(false);

  return (
    <>
      <header className="border-b border-salon-gold/25 bg-salon-surface/90 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => onNavegar?.('dashboard')}
                className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-salon-gold/50 bg-black shadow-lg shadow-salon-gold/15 transition hover:scale-105"
                title="Ir para o Dashboard"
              >
                <img
                  src="/icons/icon-192.png"
                  alt="Logo oficial Studio Luz & Stylo"
                  className="h-full w-full object-cover"
                />
              </button>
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

              {jaInstalado ? (
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-300">
                  <IconCheck className="h-3.5 w-3.5" />
                  App Instalado
                </span>
              ) : podeInstalar ? (
                <button
                  type="button"
                  onClick={instalarPwa}
                  disabled={instalando}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-salon-gold bg-salon-gold px-3.5 py-1.5 text-xs font-bold text-salon-black shadow-md shadow-salon-gold/20 transition hover:bg-salon-gold-light disabled:opacity-60"
                >
                  <IconDownload className="h-3.5 w-3.5" />
                  {instalando ? 'Instalando...' : 'Instalar App'}
                </button>
              ) : ehIos ? (
                <button
                  type="button"
                  onClick={() => setModalIosAberto(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-salon-gold/50 bg-salon-gold/15 px-3 py-1.5 text-xs font-semibold text-salon-gold-light transition hover:bg-salon-gold/25"
                >
                  <IconDownload className="h-3.5 w-3.5" />
                  Instalar no iPhone
                </button>
              ) : null}
            </div>
          </div>

          <nav
            aria-label="Módulos do sistema"
            className="mt-5 flex items-center gap-2 overflow-x-auto pb-1"
          >
            {MODULOS_NAVEGACAO.map((modulo) => {
              const ativo = paginaAtual === modulo.id;

              if (!modulo.disponivel) {
                return (
                  <span
                    key={modulo.id}
                    title={`${modulo.titulo} (em construção)`}
                    className="shrink-0 cursor-not-allowed rounded-full border border-salon-border/60 bg-salon-black/40 px-4 py-1.5 text-xs font-medium text-salon-muted/50"
                  >
                    {modulo.titulo}
                  </span>
                );
              }

              return (
                <button
                  key={modulo.id}
                  type="button"
                  onClick={() => onNavegar?.(modulo.id)}
                  aria-current={ativo ? 'page' : undefined}
                  className={`shrink-0 rounded-full px-4 py-1.5 text-xs transition ${
                    ativo
                      ? 'border border-salon-gold bg-salon-gold font-semibold text-salon-black shadow-sm shadow-salon-gold/30'
                      : 'border border-salon-border bg-salon-black/60 font-medium text-salon-ivory/80 hover:border-salon-gold/50 hover:text-salon-gold-light'
                  }`}
                >
                  {modulo.titulo}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <ModalDialog
        aberto={modalIosAberto}
        titulo="Instalar no iPhone / iPad"
        subtitulo="Adicione o Studio Luz & Stylo à Tela de Início"
        onFechar={() => setModalIosAberto(false)}
        larguraMaxima="max-w-md"
      >
        <ol className="space-y-3 text-sm text-salon-ivory/90 list-decimal pl-5">
          <li>
            Abra o site no <strong className="text-salon-gold-light">Safari</strong>.
          </li>
          <li>
            Toque no botão <strong className="text-salon-gold-light">Compartilhar</strong> na barra do navegador.
          </li>
          <li>
            Selecione <strong className="text-salon-gold-light">Adicionar à Tela de Início</strong> e confirme em <strong className="text-salon-gold-light">Adicionar</strong>.
          </li>
        </ol>
      </ModalDialog>
    </>
  );
}
