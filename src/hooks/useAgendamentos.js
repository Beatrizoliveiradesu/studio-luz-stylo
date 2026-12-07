import { useCallback, useEffect, useState } from 'react';
import {
  agendamentosService,
  clientesService,
  servicosService,
} from '../services';

/**
 * Hook CRUD para agendamentos com carregamento paralelo de clientes e serviços.
 */
export function useAgendamentos() {
  const [agendamentos, setAgendamentos] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [servicos, setServicos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState(null);
  const [refreshToken, setRefreshToken] = useState(0);

  useEffect(() => {
    let ativo = true;

    async function carregarTudo() {
      try {
        const [listaAgendamentos, listaClientes, listaServicos] =
          await Promise.all([
            agendamentosService.listar(),
            clientesService.listar({ filtros: { ativo: true } }),
            servicosService.listar({ filtros: { ativo: true } }),
          ]);

        if (ativo) {
          setAgendamentos(listaAgendamentos);
          setClientes(listaClientes);
          setServicos(listaServicos);
          setErro(null);
        }
      } catch (err) {
        if (ativo) {
          setErro(
            err?.message || 'Não foi possível carregar os agendamentos.'
          );
        }
      } finally {
        if (ativo) {
          setCarregando(false);
        }
      }
    }

    carregarTudo();

    return () => {
      ativo = false;
    };
  }, [refreshToken]);

  const recarregar = useCallback(() => {
    setCarregando(true);
    setErro(null);
    setRefreshToken((anterior) => anterior + 1);
  }, []);

  const limparErro = useCallback(() => {
    setErro(null);
  }, []);

  const criarAgendamento = useCallback(async (dados) => {
    setSalvando(true);
    setErro(null);
    try {
      const criado = await agendamentosService.criar(dados);
      setAgendamentos((anterior) =>
        [...anterior, criado].sort((a, b) =>
          a.data_hora.localeCompare(b.data_hora)
        )
      );
      return criado;
    } catch (err) {
      setErro(err?.message || 'Não foi possível criar o agendamento.');
      throw err;
    } finally {
      setSalvando(false);
    }
  }, []);

  const atualizarAgendamento = useCallback(async (id, alteracoes) => {
    setSalvando(true);
    setErro(null);
    try {
      const atualizado = await agendamentosService.atualizar(id, alteracoes);
      setAgendamentos((anterior) =>
        anterior
          .map((item) => (item.id === id ? atualizado : item))
          .sort((a, b) => a.data_hora.localeCompare(b.data_hora))
      );
      return atualizado;
    } catch (err) {
      setErro(err?.message || 'Não foi possível atualizar o agendamento.');
      throw err;
    } finally {
      setSalvando(false);
    }
  }, []);

  const removerAgendamento = useCallback(async (id) => {
    setSalvando(true);
    setErro(null);
    try {
      await agendamentosService.remover(id);
      setAgendamentos((anterior) => anterior.filter((item) => item.id !== id));
    } catch (err) {
      setErro(err?.message || 'Não foi possível excluir o agendamento.');
      throw err;
    } finally {
      setSalvando(false);
    }
  }, []);

  const cadastrarServicosPadrao = useCallback(async () => {
    setSalvando(true);
    setErro(null);
    try {
      const novos = await servicosService.cadastrarServicosPadrao();
      setServicos(novos);
      return novos;
    } catch (err) {
      setErro(err?.message || 'Não foi possível cadastrar os serviços padrão.');
      throw err;
    } finally {
      setSalvando(false);
    }
  }, []);

  return {
    agendamentos,
    clientes,
    servicos,
    carregando,
    salvando,
    erro,
    limparErro,
    recarregar,
    criarAgendamento,
    atualizarAgendamento,
    removerAgendamento,
    cadastrarServicosPadrao,
  };
}
