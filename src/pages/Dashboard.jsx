import {
  EstoqueBaixoCard,
  IconAlertTriangle,
  IconDollar,
  IconScissors,
  IconUsers,
  KpiCard,
  SalonHeader,
  ServicosDiaCard,
} from '../components';
import { BRAND } from '../constants/brand';
import { useDashboard } from '../hooks';
import { formatarHora, formatarMoeda } from '../utils/formatters';

/**
 * Tela principal de gestão diária (Dashboard) do Studio Luz & Stylo.
 */
export function Dashboard() {
  const { dados, carregando, erro, recarregar } = useDashboard();

  const faturamentoDia = dados?.faturamentoDia ?? 0;
  const vendasPagasCount = dados?.vendasPagasCount ?? 0;
  const vendasPendentesTotal = dados?.vendasPendentesTotal ?? 0;
  const servicosDoDia = dados?.servicosDoDia ?? [];
  const servicosAtivosCount = dados?.servicosAtivosCount ?? 0;
  const servicosConcluidosCount = dados?.servicosConcluidosCount ?? 0;
  const produtosEstoqueBaixo = dados?.produtosEstoqueBaixo ?? [];
  const totalClientes = dados?.totalClientes ?? 0;

  const subtituloFaturamento =
    vendasPendentesTotal > 0
      ? `${vendasPagasCount} ${vendasPagasCount === 1 ? 'venda paga' : 'vendas pagas'} • ${formatarMoeda(vendasPendentesTotal)} pendente`
      : `${vendasPagasCount} ${vendasPagasCount === 1 ? 'venda paga hoje' : 'vendas pagas hoje'}`;

  const subtituloEstoque =
    produtosEstoqueBaixo.length > 0
      ? `${produtosEstoqueBaixo.length} ${produtosEstoqueBaixo.length === 1 ? 'item precisa' : 'itens precisam'} de reposição`
      : 'Todos os produtos acima do mínimo';

  return (
    <div className="min-h-screen bg-salon-black text-salon-ivory flex flex-col">
      <SalonHeader carregando={carregando} onAtualizar={recarregar} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 space-y-6">
        <section className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-salon-gold">
              Visão Geral do Salão
            </p>
            <h2 className="font-display text-2xl font-bold text-salon-ivory sm:text-3xl">
              Dashboard
            </h2>
          </div>

          {dados?.atualizadoEm && !carregando ? (
            <p className="text-xs text-salon-muted">
              Última atualização às {formatarHora(dados.atualizadoEm)}
            </p>
          ) : null}
        </section>

        {erro ? (
          <div
            role="alert"
            className="flex flex-col justify-between gap-3 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200 sm:flex-row sm:items-center"
          >
            <span>Erro ao consultar dados do Supabase: {erro}</span>
            <button
              type="button"
              onClick={recarregar}
              className="shrink-0 rounded-lg border border-rose-400/40 bg-rose-500/20 px-3 py-1.5 text-xs font-semibold text-rose-100 transition hover:bg-rose-500/30"
            >
              Tentar novamente
            </button>
          </div>
        ) : null}

        {!erro && dados?.modoDemo ? (
          <div className="rounded-xl border border-salon-gold/35 bg-salon-gold/10 px-4 py-3 text-xs text-salon-gold-light">
            <strong className="font-semibold">Modo Demonstração:</strong>{' '}
            exibindo indicadores de exemplo. Configure as variáveis{' '}
            <code className="rounded bg-salon-black/60 px-1.5 py-0.5 text-salon-ivory">
              VITE_SUPABASE_URL
            </code>{' '}
            e{' '}
            <code className="rounded bg-salon-black/60 px-1.5 py-0.5 text-salon-ivory">
              VITE_SUPABASE_ANON_KEY
            </code>{' '}
            no arquivo{' '}
            <code className="rounded bg-salon-black/60 px-1.5 py-0.5 text-salon-ivory">
              .env
            </code>{' '}
            para carregar os dados reais.
          </div>
        ) : null}

        <section
          aria-label="Indicadores principais"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          <KpiCard
            titulo="Faturamento do Dia"
            valor={formatarMoeda(faturamentoDia)}
            subtitulo={subtituloFaturamento}
            Icone={IconDollar}
            variante="destaque"
            carregando={carregando}
          />

          <KpiCard
            titulo="Serviços do Dia"
            valor={String(servicosAtivosCount)}
            subtitulo={`${servicosConcluidosCount} ${servicosConcluidosCount === 1 ? 'concluído' : 'concluídos'} hoje`}
            Icone={IconScissors}
            carregando={carregando}
          />

          <KpiCard
            titulo="Estoque Baixo"
            valor={String(produtosEstoqueBaixo.length)}
            subtitulo={subtituloEstoque}
            Icone={IconAlertTriangle}
            variante={produtosEstoqueBaixo.length > 0 ? 'alerta' : 'padrao'}
            carregando={carregando}
          />

          <KpiCard
            titulo="Total de Clientes"
            valor={String(totalClientes)}
            subtitulo="Clientes ativos cadastrados"
            Icone={IconUsers}
            carregando={carregando}
          />
        </section>

        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <ServicosDiaCard
              servicos={servicosDoDia}
              totalAtivos={servicosAtivosCount}
              totalConcluidos={servicosConcluidosCount}
              carregando={carregando}
            />
          </div>

          <div className="lg:col-span-5">
            <EstoqueBaixoCard
              produtos={produtosEstoqueBaixo}
              carregando={carregando}
            />
          </div>
        </section>
      </main>

      <footer className="border-t border-salon-border bg-salon-surface/50 py-4 text-center text-xs text-salon-muted">
        <span className="font-semibold text-salon-gold">{BRAND.nome}</span>
        {' • '}
        <span>&ldquo;{BRAND.slogan}&rdquo;</span>
        {' • '}
        <span>{BRAND.experiencia}</span>
      </footer>
    </div>
  );
}
