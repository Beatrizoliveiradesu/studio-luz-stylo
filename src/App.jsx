import { useCallback, useEffect, useState } from 'react';
import { SalonHeader } from './components';
import { BRAND } from './constants/brand';
import { Agendamentos, Clientes, Dashboard, Estoque, Vendas } from './pages';

const ROTAS_ATIVAS = {
  dashboard: Dashboard,
  produtos_estoque: Estoque,
  clientes: Clientes,
  agendamentos: Agendamentos,
  vendas: Vendas,
};

/**
 * Lê o identificador da tela atual a partir do hash da URL.
 */
function obterPaginaDoHash() {
  if (typeof window === 'undefined') return 'dashboard';
  const id = window.location.hash.replace(/^#\/?/, '');
  return ROTAS_ATIVAS[id] ? id : 'dashboard';
}

/**
 * Componente raiz que coordena cabeçalho, navegação e rodapé da aplicação.
 */
export function App() {
  const [paginaAtual, setPaginaAtual] = useState(obterPaginaDoHash);

  useEffect(() => {
    /** Sincroniza a página ativa quando o hash do navegador muda. */
    const handleHashChange = () => {
      setPaginaAtual(obterPaginaDoHash());
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  /** Navega entre os módulos ativos atualizando o estado e o hash da URL. */
  const navegarPara = useCallback((paginaId) => {
    if (!ROTAS_ATIVAS[paginaId]) return;
    setPaginaAtual(paginaId);
    if (typeof window !== 'undefined') {
      window.location.hash = `#/${paginaId}`;
    }
  }, []);

  const PaginaComponente = ROTAS_ATIVAS[paginaAtual] || Dashboard;

  return (
    <div className="min-h-screen bg-salon-black text-salon-ivory flex flex-col">
      <SalonHeader paginaAtual={paginaAtual} onNavegar={navegarPara} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
        <PaginaComponente onNavegar={navegarPara} />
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

export default App;
