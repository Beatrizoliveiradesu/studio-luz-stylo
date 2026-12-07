import { useCallback, useEffect, useState } from 'react';

/**
 * Hook genérico para gerenciar operações CRUD com estado de carregamento e erro.
 */
export function useCrudResource(repository, { filtros = {} } = {}) {
  const [itens, setItens] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState(null);
  const [refreshToken, setRefreshToken] = useState(0);

  const filtrosSerializados = JSON.stringify(filtros);

  useEffect(() => {
    let ativo = true;

    /** Carrega a lista inicial ou atualizada de registros do repositório. */
    async function carregar() {
      try {
        const filtrosAtivos = JSON.parse(filtrosSerializados);
        const lista = await repository.listar({ filtros: filtrosAtivos });
        if (ativo) {
          setItens(lista);
          setErro(null);
        }
      } catch (err) {
        if (ativo) {
          setErro(err?.message || 'Erro ao carregar os registros.');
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
  }, [repository, filtrosSerializados, refreshToken]);

  /** Dispara uma nova listagem dos registros no repositório. */
  const recarregar = useCallback(() => {
    setCarregando(true);
    setErro(null);
    setRefreshToken((anterior) => anterior + 1);
  }, []);

  /** Limpa o erro atualmente exibido pelo hook. */
  const limparErro = useCallback(() => {
    setErro(null);
  }, []);

  /** Cria um novo registro e adiciona o resultado à lista local. */
  const criar = useCallback(
    async (dados) => {
      setSalvando(true);
      setErro(null);
      try {
        const criado = await repository.criar(dados);
        setItens((anterior) => [...anterior, criado]);
        return criado;
      } catch (err) {
        setErro(err?.message || 'Não foi possível salvar o registro.');
        throw err;
      } finally {
        setSalvando(false);
      }
    },
    [repository]
  );

  /** Atualiza um registro existente e sincroniza a lista local. */
  const atualizar = useCallback(
    async (id, alteracoes) => {
      setSalvando(true);
      setErro(null);
      try {
        const atualizado = await repository.atualizar(id, alteracoes);
        setItens((anterior) =>
          anterior.map((item) => (item.id === id ? atualizado : item))
        );
        return atualizado;
      } catch (err) {
        setErro(err?.message || 'Não foi possível atualizar o registro.');
        throw err;
      } finally {
        setSalvando(false);
      }
    },
    [repository]
  );

  /** Exclui um registro pelo identificador e remove da lista local. */
  const remover = useCallback(
    async (id) => {
      setSalvando(true);
      setErro(null);
      try {
        await repository.remover(id);
        setItens((anterior) => anterior.filter((item) => item.id !== id));
      } catch (err) {
        setErro(err?.message || 'Não foi possível excluir o registro.');
        throw err;
      } finally {
        setSalvando(false);
      }
    },
    [repository]
  );

  return {
    itens,
    carregando,
    salvando,
    erro,
    limparErro,
    recarregar,
    criar,
    atualizar,
    remover,
  };
}
