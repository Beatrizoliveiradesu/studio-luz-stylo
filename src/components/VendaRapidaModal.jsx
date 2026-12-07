import { useEffect, useMemo, useState } from 'react';
import { FORMAS_PAGAMENTO } from '../constants/salon';
import {
  calcularTotalVenda,
  clientesService,
  obterBaixasRegistradasAgendamento,
  planejarBaixaEstoqueServico,
  produtosEstoqueService,
  servicosService,
  vendasService,
} from '../services';
import { formatarMoeda } from '../utils/formatters';
import { validarVendaServico } from '../utils/validators';
import { ModalDialog } from './ModalDialog';

const INPUT_CLASSE =
  'w-full rounded-xl border border-salon-border bg-salon-black/80 px-3.5 py-2.5 text-sm text-salon-ivory placeholder:text-salon-muted/60 focus:border-salon-gold focus:outline-none';

/**
 * Monta os valores iniciais do formulário de venda rápida a partir de um agendamento ou serviço.
 */
function criarEstadoInicialVenda(agendamentoInicial, servicos) {
  const servicoBase =
    servicos.find((s) => s.id === agendamentoInicial?.servico_id) ||
    servicos[0];

  return {
    cliente_id: agendamentoInicial?.cliente_id || '',
    servico_id: agendamentoInicial?.servico_id || servicoBase?.id || '',
    forma_pagamento: 'pix',
    valor_unitario: Number(
      agendamentoInicial?.valor_previsto ?? servicoBase?.preco ?? 0
    ),
    desconto: 0,
    observacoes: '',
  };
}

/**
 * Modal de venda rápida de serviço com validação e baixa automática de estoque.
 */
export function VendaRapidaModal({
  aberto,
  agendamentoInicial = null,
  clientesExternos = null,
  servicosExternos = null,
  produtosExternos = null,
  onFechar,
  onSucesso,
}) {
  const [clientes, setClientes] = useState(clientesExternos || []);
  const [servicos, setServicos] = useState(servicosExternos || []);
  const [produtos, setProdutos] = useState(produtosExternos || []);
  const [carregandoOpcoes, setCarregandoOpcoes] = useState(false);

  const [form, setForm] = useState(() =>
    criarEstadoInicialVenda(agendamentoInicial, servicosExternos || [])
  );
  const [errosCampo, setErrosCampo] = useState({});
  const [erroGeral, setErroGeral] = useState('');
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    if (!aberto) return undefined;
    let ativo = true;

    /** Carrega listas auxiliares quando o modal é aberto fora da tela de Agendamentos. */
    async function prepararDados() {
      setErrosCampo({});
      setErroGeral('');

      if (clientesExternos && servicosExternos && produtosExternos) {
        setClientes(clientesExternos);
        setServicos(servicosExternos);
        setProdutos(produtosExternos);
        setForm(criarEstadoInicialVenda(agendamentoInicial, servicosExternos));
        return;
      }

      setCarregandoOpcoes(true);
      try {
        const [listaClientes, listaServicos, listaProdutos] = await Promise.all(
          [
            clientesService.listar({ filtros: { ativo: true } }),
            servicosService.listar({ filtros: { ativo: true } }),
            produtosEstoqueService.listar({ filtros: { ativo: true } }),
          ]
        );
        if (ativo) {
          setClientes(listaClientes);
          setServicos(listaServicos);
          setProdutos(listaProdutos);
          setForm(criarEstadoInicialVenda(agendamentoInicial, listaServicos));
        }
      } catch (err) {
        if (ativo) {
          setErroGeral(
            err?.message || 'Não foi possível carregar clientes e serviços.'
          );
        }
      } finally {
        if (ativo) {
          setCarregandoOpcoes(false);
        }
      }
    }

    prepararDados();

    return () => {
      ativo = false;
    };
  }, [
    aberto,
    agendamentoInicial,
    clientesExternos,
    servicosExternos,
    produtosExternos,
  ]);

  const servicoSelecionado = useMemo(
    () => servicos.find((s) => s.id === form.servico_id) || null,
    [servicos, form.servico_id]
  );

  const baixaJaFeita = useMemo(
    () =>
      agendamentoInicial?.id
        ? obterBaixasRegistradasAgendamento(agendamentoInicial.id).length > 0
        : false,
    [agendamentoInicial]
  );

  const previsaoBaixa = useMemo(
    () => planejarBaixaEstoqueServico(servicoSelecionado, produtos),
    [servicoSelecionado, produtos]
  );

  const valorLiquido = useMemo(() => {
    try {
      return calcularTotalVenda({
        valor_unitario: form.valor_unitario === '' ? 0 : form.valor_unitario,
        quantidade: 1,
        desconto: form.desconto === '' ? 0 : form.desconto,
      });
    } catch {
      return 0;
    }
  }, [form.valor_unitario, form.desconto]);

  /** Atualiza o serviço escolhido e preenche o valor padrão cadastrado. */
  function handleTrocaServico(servicoId) {
    const encontrado = servicos.find((s) => s.id === servicoId);
    setForm((prev) => ({
      ...prev,
      servico_id: servicoId,
      valor_unitario: encontrado ? Number(encontrado.preco || 0) : 0,
    }));
    setErrosCampo((prev) => ({ ...prev, servico_id: undefined }));
  }

  /** Valida e conclui a venda do serviço disparando a baixa automática no estoque. */
  async function handleSubmit(event) {
    event.preventDefault();
    const { valido, erros } = validarVendaServico(form);
    if (!valido) {
      setErrosCampo(erros);
      setErroGeral('Corrija os campos destacados antes de concluir a venda.');
      return;
    }

    setSalvando(true);
    setErroGeral('');
    setErrosCampo({});

    try {
      const venda = await vendasService.registrarVendaServico({
        cliente_id: form.cliente_id || null,
        agendamento_id: agendamentoInicial?.id || null,
        servico_id: form.servico_id,
        valor_unitario: Number(form.valor_unitario),
        desconto: Number(form.desconto || 0),
        forma_pagamento: form.forma_pagamento,
        observacoes: form.observacoes.trim() || null,
      });
      await onSucesso?.(venda);
      onFechar();
    } catch (err) {
      setErroGeral(err?.message || 'Não foi possível registrar a venda.');
    } finally {
      setSalvando(false);
    }
  }

  return (
    <ModalDialog
      aberto={aberto}
      titulo={
        agendamentoInicial
          ? 'Faturar Atendimento'
          : 'Registrar Venda de Serviço'
      }
      subtitulo="Registra o faturamento do dia e baixa automaticamente os produtos correspondentes"
      onFechar={onFechar}
    >
      <form noValidate onSubmit={handleSubmit} className="space-y-4">
        {erroGeral ? (
          <p
            role="alert"
            className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200"
          >
            {erroGeral}
          </p>
        ) : null}

        {carregandoOpcoes ? (
          <div className="h-32 animate-pulse rounded-xl bg-salon-elevated" />
        ) : (
          <>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-salon-gold-light">
                Serviço vendido *
              </label>
              <select
                value={form.servico_id}
                disabled={Boolean(agendamentoInicial)}
                onChange={(event) => handleTrocaServico(event.target.value)}
                className={`${INPUT_CLASSE} ${
                  errosCampo.servico_id ? 'border-rose-500' : ''
                }`}
              >
                <option value="">Selecione um serviço...</option>
                {servicos.map((srv) => (
                  <option key={srv.id} value={srv.id}>
                    {srv.nome} — {formatarMoeda(srv.preco)}
                  </option>
                ))}
              </select>
              {errosCampo.servico_id ? (
                <p className="mt-1 text-xs text-rose-300">
                  {errosCampo.servico_id}
                </p>
              ) : null}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-salon-gold-light">
                Cliente (opcional)
              </label>
              <select
                value={form.cliente_id}
                disabled={Boolean(agendamentoInicial?.cliente_id)}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    cliente_id: event.target.value,
                  }))
                }
                className={INPUT_CLASSE}
              >
                <option value="">Atendimento avulso</option>
                {clientes.map((cli) => (
                  <option key={cli.id} value={cli.id}>
                    {cli.nome}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-salon-gold-light">
                  Valor (R$) *
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.valor_unitario}
                  onChange={(event) => {
                    setForm((prev) => ({
                      ...prev,
                      valor_unitario: event.target.value,
                    }));
                    setErrosCampo((prev) => ({
                      ...prev,
                      valor_unitario: undefined,
                    }));
                  }}
                  className={`${INPUT_CLASSE} ${
                    errosCampo.valor_unitario ? 'border-rose-500' : ''
                  }`}
                />
                {errosCampo.valor_unitario ? (
                  <p className="mt-1 text-xs text-rose-300">
                    {errosCampo.valor_unitario}
                  </p>
                ) : null}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-salon-gold-light">
                  Desconto (R$)
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.desconto}
                  onChange={(event) => {
                    setForm((prev) => ({
                      ...prev,
                      desconto: event.target.value,
                    }));
                    setErrosCampo((prev) => ({
                      ...prev,
                      desconto: undefined,
                    }));
                  }}
                  className={`${INPUT_CLASSE} ${
                    errosCampo.desconto ? 'border-rose-500' : ''
                  }`}
                />
                {errosCampo.desconto ? (
                  <p className="mt-1 text-xs text-rose-300">
                    {errosCampo.desconto}
                  </p>
                ) : null}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-salon-gold-light">
                  Pagamento *
                </label>
                <select
                  value={form.forma_pagamento}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      forma_pagamento: event.target.value,
                    }))
                  }
                  className={INPUT_CLASSE}
                >
                  {FORMAS_PAGAMENTO.map((fp) => (
                    <option key={fp.valor} value={fp.valor}>
                      {fp.rotulo}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {servicoSelecionado ? (
              <div className="rounded-xl border border-salon-border bg-salon-black/60 p-3.5 text-xs">
                <p className="font-semibold uppercase tracking-wider text-salon-gold">
                  Regra de Estoque
                </p>
                {baixaJaFeita ? (
                  <p className="mt-1 text-emerald-300">
                    Os produtos deste atendimento já foram baixados no
                    agendamento e não serão descontados novamente.
                  </p>
                ) : !previsaoBaixa.possuiRegras ? (
                  <p className="mt-1 text-salon-muted">
                    Este serviço não possui baixa automática de produtos
                    configurada.
                  </p>
                ) : !previsaoBaixa.podeBaixar ? (
                  <p className="mt-1 text-rose-300">
                    {previsaoBaixa.erros.join(' ')}
                  </p>
                ) : (
                  <ul className="mt-1.5 space-y-1 text-salon-ivory/90">
                    {previsaoBaixa.itensPlanejados.map((item) => (
                      <li key={item.produtoId}>
                        • {item.nome}:{' '}
                        <span className="font-semibold text-salon-gold-light">
                          -{item.quantidadeBaixada} {item.unidade}
                        </span>{' '}
                        (restará {item.novaQuantidade} {item.unidade})
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ) : null}

            <div className="flex items-center justify-between rounded-xl border border-salon-gold/30 bg-salon-gold/10 px-4 py-2.5 text-xs">
              <span className="text-salon-gold-light">Total da venda:</span>
              <span className="font-display text-lg font-bold text-salon-gold-light">
                {formatarMoeda(valorLiquido)}
              </span>
            </div>
          </>
        )}

        <div className="flex items-center justify-end gap-3 border-t border-salon-border pt-4">
          <button
            type="button"
            onClick={onFechar}
            disabled={salvando}
            className="rounded-xl border border-salon-border bg-salon-black/70 px-4 py-2 text-xs font-medium text-salon-ivory hover:border-salon-gold/40"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={salvando || carregandoOpcoes}
            className="rounded-xl border border-salon-gold bg-salon-gold px-5 py-2 text-xs font-bold text-salon-black transition hover:bg-salon-gold-light disabled:opacity-60"
          >
            {salvando ? 'Registrando...' : 'Confirmar Venda'}
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}
