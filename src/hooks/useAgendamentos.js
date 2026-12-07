import { useCallback, useEffect, useState } from 'react';
import {
  agendamentosService,
  clientesService,
  produtosEstoqueService,
  servicosService,
  vendasService,
} from '../services';

/**
 * Hook CRUD para agendamentos com carregamento paralelo de clientes, serviços e produtos do estoque.
 */
export function useAgendamentos() {
  const [agendamentos, setAgendamentos] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [servicos, setServicos] = useState([]);
  const [produtos, setProdutos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState(null);
  const [refreshToken, setRefreshToken] = useState(0);

  useEffect(() => {
    let ativo = true;

    /** Carrega em paralelo agendamentos, clientes, serviços e produtos ativos. */
    async function carregarTudo() {
      try {
        const [
          listaAgendamentos,
          listaClientes,
          listaServicos,
          listaProdutos,
        ] = await Promise.all([
          agendamentosService.listar(),
          clientesService.listar({ filtros: { ativo: true } }),
          servicosService.listar({ filtros: { ativo: true } }),
          produtosEstoqueService.listar({ filtros: { ativo: true } }),
        ]);

        if (ativo) {
          setAgendamentos(listaAgendamentos);
          setClientes(listaClientes);
          setServicos(listaServicos);
          setProdutos(listaProdutos);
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

  /** Força recarregamento completo dos dados da agenda e do estoque. */
  const recarregar = useCallback(() => {
    setCarregando(true);
    setErro(null);
    setRefreshToken((anterior) => anterior + 1);
  }, []);

  /** Limpa a mensagem de erro atual da tela. */
  const limparErro = useCallback(() => {
    setErro(null);
  }, []);

  /** Atualiza apenas o saldo em memória dos produtos após baixa ou estorno. */
  const sincronizarProdutos = useCallback(async () => {
    const listaAtualizada = await produtosEstoqueService.listar({
      filtros: { ativo: true },
    });
    setProdutos(listaAtualizada);
  }, []);

  /** Cria um agendamento com baixa automática dos produtos correspondentes. */
  const criarAgendamento = useCallback(
    async (dados) => {
      setSalvando(true);
      setErro(null);
      try {
        const criado = await agendamentosService.criar(dados);
        setAgendamentos((anterior) =>
          [...anterior, criado].sort((a, b) =>
            a.data_hora.localeCompare(b.data_hora)
          )
        );
        await sincronizarProdutos();
        return criado;
      } catch (err) {
        setErro(err?.message || 'Não foi possível criar o agendamento.');
        throw err;
      } finally {
        setSalvando(false);
      }
    },
    [sincronizarProdutos]
  );

  /** Atualiza um agendamento tratando baixa ou estorno automático de estoque. */
  const atualizarAgendamento = useCallback(
    async (id, alteracoes) => {
      setSalvando(true);
      setErro(null);
      try {
        const atualizado = await agendamentosService.atualizar(id, alteracoes);
        setAgendamentos((anterior) =>
          anterior
            .map((item) => (item.id === id ? atualizado : item))
            .sort((a, b) => a.data_hora.localeCompare(b.data_hora))
        );
        await sincronizarProdutos();
        return atualizado;
      } catch (err) {
        setErro(err?.message || 'Não foi possível atualizar o agendamento.');
        throw err;
      } finally {
        setSalvando(false);
      }
    },
    [sincronizarProdutos]
  );

  /** Exclui um agendamento e estorna eventuais baixas de estoque vinculadas. */
  const removerAgendamento = useCallback(
    async (id) => {
      setSalvando(true);
      setErro(null);
      try {
        await agendamentosService.remover(id);
        setAgendamentos((anterior) =>
          anterior.filter((item) => item.id !== id)
        );
        await sincronizarProdutos();
      } catch (err) {
        setErro(err?.message || 'Não foi possível excluir o agendamento.');
        throw err;
      } finally {
        setSalvando(false);
      }
    },
    [sincronizarProdutos]
  );

  /** Fatura e conclui um agendamento evitando dupla baixa no estoque. */
  const faturarAgendamento = useCallback(
    async (dadosVenda) => {
      setSalvando(true);
      setErro(null);
      try {
        const venda = await vendasService.registrarVendaServico(dadosVenda);
        if (dadosVenda.agendamento_id) {
          setAgendamentos((anterior) =>
            anterior.map((item) =>
              item.id === dadosVenda.agendamento_id
                ? { ...item, status: 'concluido' }
                : item
            )
          );
        }
        await sincronizarProdutos();
        return venda;
      } catch (err) {
        setErro(err?.message || 'Não foi possível registrar a venda.');
        throw err;
      } finally {
        setSalvando(false);
      }
    },
    [sincronizarProdutos]
  );

  /** Cadastra os serviços padrão do salão quando a tabela servicos estiver vazia. */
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
    produtos,
    carregando,
    salvando,
    erro,
    limparErro,
    recarregar,
    criarAgendamento,
    atualizarAgendamento,
    removerAgendamento,
    faturarAgendamento,
    cadastrarServicosPadrao,
  };
}
