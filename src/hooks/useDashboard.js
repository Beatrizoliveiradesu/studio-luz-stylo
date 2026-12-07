import { useCallback, useEffect, useState } from 'react';
import { buscarDadosDashboard } from '../services';

/**
 * Carrega e gerencia o estado dos indicadores e listagens do Dashboard.
 */
export function useDashboard() {
  const [dados, setDados] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const [refreshToken, setRefreshToken] = useState(0);

  useEffect(() => {
    let ativo = true;

    /** Busca os dados consolidados do Dashboard de forma assíncrona. */
    async function carregar() {
      try {
        const resultado = await buscarDadosDashboard();
        if (ativo) {
          setDados(resultado);
          setErro(null);
        }
      } catch (err) {
        if (ativo) {
          setErro(
            err?.message || 'Não foi possível carregar os dados do Dashboard.'
          );
        }
      } finally {
        if (ativo) {
          setCarregando(false);
        }
      }
    }

    carregar();

    return () => {
      ativo = false;
    };
  }, [refreshToken]);

  /** Força nova consulta dos indicadores do Dashboard. */
  const recarregar = useCallback(() => {
    setCarregando(true);
    setErro(null);
    setRefreshToken((anterior) => anterior + 1);
  }, []);

  return { dados, carregando, erro, recarregar };
}
