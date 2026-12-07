import { useMemo, useState } from 'react';
import {
  ConfirmDialog,
  EmptyState,
  IconCalendar,
  IconClock,
  IconDollar,
  IconPencil,
  IconPlus,
  IconRefresh,
  IconScissors,
  IconSearch,
  IconTrash,
  ModalDialog,
  StatusBanner,
  VendaRapidaModal,
} from '../components';
import {
  PROFISSIONAIS_SUGERIDOS,
  STATUS_AGENDAMENTO,
  STATUS_AGENDAMENTO_MAP,
} from '../constants/salon';
import { useAgendamentos } from '../hooks';
import { planejarBaixaEstoqueServico } from '../services';
import {
  combinarDataHorarioParaIso,
  extrairDataLocalInput,
  extrairHoraLocalInput,
  formatarDataCurta,
  formatarHora,
  formatarMoeda,
  obterHojeInput,
} from '../utils/formatters';
import { validarAgendamento } from '../utils/validators';

const INPUT_CLASSE =
  'w-full rounded-xl border border-salon-border bg-salon-black/80 px-3.5 py-2.5 text-sm text-salon-ivory placeholder:text-salon-muted/60 focus:border-salon-gold focus:outline-none';

/**
 * Monta os valores padrão do formulário de novo agendamento.
 */
function criarFormInicial(clientes, servicos) {
  const primeiroServico = servicos[0];
  return {
    cliente_id: clientes[0]?.id || '',
    servico_id: primeiroServico?.id || '',
    data: obterHojeInput(),
    horario: '09:00',
    profissional: PROFISSIONAIS_SUGERIDOS[0],
    status: 'agendado',
    duracao_minutos: Number(primeiroServico?.duracao_minutos || 60),
    valor_previsto: Number(primeiroServico?.preco || 0),
    observacoes: '',
  };
}

/**
 * Formata uma lista de baixas ou estornos de estoque para mensagem amigável na tela.
 */
function formatarResumoMovimentacao(itens, sinal = '-') {
  return itens
    .map(
      (item) =>
        `${item.nome} (${sinal}${item.quantidadeBaixada} ${item.unidade}, saldo: ${item.novaQuantidade} ${item.unidade})`
    )
    .join('; ');
}

/**
 * Tela de agenda e CRUD de agendamentos do Studio Luz & Stylo.
 */
export function Agendamentos({ onNavegar }) {
  const {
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
  } = useAgendamentos();

  const [busca, setBusca] = useState('');
  const [filtroPeriodo, setFiltroPeriodo] = useState('todos');
  const [dataEspecifica, setDataEspecifica] = useState(obterHojeInput());
  const [statusFiltro, setStatusFiltro] = useState('todos');

  const [modalAberto, setModalAberto] = useState(false);
  const [agendamentoEditando, setAgendamentoEditando] = useState(null);
  const [form, setForm] = useState(() => criarFormInicial([], []));
  const [errosCampo, setErrosCampo] = useState({});
  const [erroForm, setErroForm] = useState('');
  const [mensagemSucesso, setMensagemSucesso] = useState('');

  const [agendamentoParaExcluir, setAgendamentoParaExcluir] = useState(null);
  const [agendamentoParaFaturar, setAgendamentoParaFaturar] = useState(null);

  const agendamentosFiltrados = useMemo(() => {
    const hoje = obterHojeInput();
    const termo = busca.trim().toLowerCase();

    return agendamentos.filter((ag) => {
      const dataLocal = extrairDataLocalInput(ag.data_hora);

      if (filtroPeriodo === 'hoje' && dataLocal !== hoje) {
        return false;
      }
      if (
        filtroPeriodo === 'data' &&
        dataEspecifica &&
        dataLocal !== dataEspecifica
      ) {
        return false;
      }

      if (statusFiltro !== 'todos' && ag.status !== statusFiltro) {
        return false;
      }

      if (!termo) return true;

      return [
        ag.cliente?.nome,
        ag.servico?.nome,
        ag.profissional,
        ag.observacoes,
      ]
        .filter(Boolean)
        .some((campo) => campo.toLowerCase().includes(termo));
    });
  }, [agendamentos, busca, filtroPeriodo, dataEspecifica, statusFiltro]);

  const resumo = useMemo(() => {
    const confirmados = agendamentosFiltrados.filter(
      (a) => a.status === 'confirmado' || a.status === 'em_atendimento'
    ).length;
    const concluidos = agendamentosFiltrados.filter(
      (a) => a.status === 'concluido'
    ).length;

    return {
      total: agendamentosFiltrados.length,
      confirmados,
      concluidos,
    };
  }, [agendamentosFiltrados]);

  const servicoSelecionadoForm = useMemo(
    () => servicos.find((s) => s.id === form.servico_id) || null,
    [servicos, form.servico_id]
  );

  const previsaoBaixaForm = useMemo(() => {
    if (
      form.status === 'cancelado' ||
      form.status === 'nao_compareceu' ||
      (agendamentoEditando &&
        agendamentoEditando.servico_id === form.servico_id &&
        agendamentoEditando.status !== 'cancelado' &&
        agendamentoEditando.status !== 'nao_compareceu')
    ) {
      return { possuiRegras: false, podeBaixar: true, itensPlanejados: [], erros: [] };
    }
    return planejarBaixaEstoqueServico(servicoSelecionadoForm, produtos);
  }, [servicoSelecionadoForm, produtos, form.status, form.servico_id, agendamentoEditando]);

  /** Atualiza um campo do formulário e limpa sua mensagem de erro individual. */
  function atualizarCampo(campo, valor) {
    setForm((prev) => ({ ...prev, [campo]: valor }));
    setErrosCampo((prev) => ({ ...prev, [campo]: undefined }));
  }

  /** Abre o modal para criação de um novo agendamento. */
  function abrirNovoAgendamento() {
    setAgendamentoEditando(null);
    setForm(criarFormInicial(clientes, servicos));
    setErrosCampo({});
    setErroForm('');
    setModalAberto(true);
  }

  /** Abre o modal preenchido para edição de um agendamento existente. */
  function abrirEdicao(agendamento) {
    setAgendamentoEditando(agendamento);
    setForm({
      cliente_id: agendamento.cliente_id || '',
      servico_id: agendamento.servico_id || '',
      data: extrairDataLocalInput(agendamento.data_hora),
      horario: extrairHoraLocalInput(agendamento.data_hora),
      profissional: agendamento.profissional || '',
      status: agendamento.status || 'agendado',
      duracao_minutos: Number(agendamento.duracao_minutos || 60),
      valor_previsto: Number(agendamento.valor_previsto || 0),
      observacoes: agendamento.observacoes || '',
    });
    setErrosCampo({});
    setErroForm('');
    setModalAberto(true);
  }

  /** Fecha o modal de agendamento limpando erros temporários. */
  function fecharModal() {
    setModalAberto(false);
    setAgendamentoEditando(null);
    setErrosCampo({});
    setErroForm('');
  }

  /** Atualiza o serviço selecionado preenchendo duração e valor sugeridos. */
  function handleTrocaServico(servicoId) {
    const servicoSelecionado = servicos.find((s) => s.id === servicoId);
    setForm((prev) => ({
      ...prev,
      servico_id: servicoId,
      duracao_minutos: servicoSelecionado
        ? Number(servicoSelecionado.duracao_minutos || 60)
        : prev.duracao_minutos,
      valor_previsto: servicoSelecionado
        ? Number(servicoSelecionado.preco || 0)
        : prev.valor_previsto,
    }));
    setErrosCampo((prev) => ({ ...prev, servico_id: undefined }));
  }

  /** Valida e salva o agendamento executando a baixa automática no estoque quando aplicável. */
  async function handleSalvar(event) {
    event.preventDefault();

    const { valido, erros } = validarAgendamento(form);
    if (!valido) {
      setErrosCampo(erros);
      setErroForm('Corrija os campos destacados antes de salvar o agendamento.');
      return;
    }

    const payload = {
      cliente_id: form.cliente_id,
      servico_id: form.servico_id,
      profissional: form.profissional.trim(),
      data_hora: combinarDataHorarioParaIso(form.data, form.horario),
      duracao_minutos: Math.floor(Number(form.duracao_minutos)),
      valor_previsto: Number(form.valor_previsto || 0),
      status: form.status,
      observacoes: form.observacoes.trim() || null,
    };

    try {
      const resultado = agendamentoEditando
        ? await atualizarAgendamento(agendamentoEditando.id, payload)
        : await criarAgendamento(payload);

      const baixas = resultado?._baixasEstoque || [];
      const estornos = resultado?._estornosEstoque || [];

      if (baixas.length > 0) {
        setMensagemSucesso(
          `Agendamento salvo! Baixa automática no estoque: ${formatarResumoMovimentacao(baixas, '-')}.`
        );
      } else if (estornos.length > 0) {
        setMensagemSucesso(
          `Agendamento atualizado! Produtos estornados ao estoque: ${formatarResumoMovimentacao(estornos, '+')}.`
        );
      } else {
        setMensagemSucesso('Agendamento salvo com sucesso.');
      }

      fecharModal();
    } catch (err) {
      setErroForm(err?.message || 'Não foi possível salvar o agendamento.');
    }
  }

  /** Altera rapidamente o status de um agendamento direto da listagem. */
  async function handleAlterarStatusRapido(agendamento, novoStatus) {
    try {
      const atualizado = await atualizarAgendamento(agendamento.id, {
        status: novoStatus,
      });
      const baixas = atualizado?._baixasEstoque || [];
      const estornos = atualizado?._estornosEstoque || [];

      if (estornos.length > 0) {
        setMensagemSucesso(
          `Status alterado. Estoque estornado automaticamente: ${formatarResumoMovimentacao(estornos, '+')}.`
        );
      } else if (baixas.length > 0) {
        setMensagemSucesso(
          `Atendimento reativado! Baixa automática no estoque: ${formatarResumoMovimentacao(baixas, '-')}.`
        );
      }
    } catch {
      // Erro exibido no StatusBanner
    }
  }

  /** Confirma a exclusão do agendamento e informa caso produtos tenham sido estornados. */
  async function handleConfirmarExclusao() {
    if (!agendamentoParaExcluir) return;
    try {
      await removerAgendamento(agendamentoParaExcluir.id);
      setAgendamentoParaExcluir(null);
      setMensagemSucesso('Agendamento excluído com sucesso.');
    } catch {
      setAgendamentoParaExcluir(null);
    }
  }

  /** Atualiza a lista local após faturar um atendimento pelo modal de venda rápida. */
  async function handleSucessoFaturamento(venda) {
    if (venda?._baixasEstoque?.length > 0) {
      setMensagemSucesso(
        `Venda de ${formatarMoeda(venda.valor_total)} registrada! Baixa automática no estoque: ${formatarResumoMovimentacao(venda._baixasEstoque, '-')}.`
      );
    } else {
      setMensagemSucesso(
        `Venda de ${formatarMoeda(venda.valor_total)} registrada e atendimento concluído!`
      );
    }
    await recarregar();
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-salon-gold">
            Agenda de Atendimentos
          </p>
          <h2 className="font-display text-2xl font-bold text-salon-ivory sm:text-3xl">
            Agendamentos
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={recarregar}
            disabled={carregando}
            className="inline-flex items-center gap-2 rounded-xl border border-salon-border bg-salon-surface px-3.5 py-2 text-xs font-medium text-salon-ivory transition hover:border-salon-gold/50 disabled:opacity-60"
          >
            <IconRefresh
              className={`h-3.5 w-3.5 ${carregando ? 'animate-spin' : ''}`}
            />
            Atualizar
          </button>

          <button
            type="button"
            onClick={abrirNovoAgendamento}
            disabled={clientes.length === 0 || servicos.length === 0}
            className="inline-flex items-center gap-2 rounded-xl border border-salon-gold bg-salon-gold px-4 py-2 text-xs font-bold text-salon-black shadow-lg shadow-salon-gold/20 transition hover:bg-salon-gold-light disabled:cursor-not-allowed disabled:opacity-50"
          >
            <IconPlus className="h-4 w-4" />
            Novo Agendamento
          </button>
        </div>
      </section>

      <StatusBanner
        erro={erro}
        sucesso={mensagemSucesso}
        onTentarNovamente={recarregar}
        onFecharErro={limparErro}
        onFecharSucesso={() => setMensagemSucesso('')}
      />

      {!carregando && (clientes.length === 0 || servicos.length === 0) ? (
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-100 sm:flex-row sm:items-center">
          <div>
            <p className="font-semibold">
              Pré-requisitos para novos agendamentos:
            </p>
            <p className="mt-0.5 text-amber-200/80">
              {clientes.length === 0
                ? 'Cadastre ao menos uma cliente na tela Clientes. '
                : ''}
              {servicos.length === 0
                ? 'Nenhum serviço ativo encontrado na tabela servicos.'
                : ''}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {clientes.length === 0 && onNavegar ? (
              <button
                type="button"
                onClick={() => onNavegar('clientes')}
                className="rounded-xl border border-salon-gold bg-salon-gold/20 px-3 py-1.5 font-semibold text-salon-gold-light hover:bg-salon-gold/30"
              >
                Ir para Clientes
              </button>
            ) : null}
            {servicos.length === 0 ? (
              <button
                type="button"
                onClick={cadastrarServicosPadrao}
                disabled={salvando}
                className="rounded-xl border border-salon-gold bg-salon-gold px-3 py-1.5 font-bold text-salon-black hover:bg-salon-gold-light disabled:opacity-60"
              >
                Cadastrar serviços padrão
              </button>
            ) : null}
          </div>
        </div>
      ) : null}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-salon-gold/25 bg-salon-surface p-4">
          <p className="text-xs uppercase tracking-wider text-salon-muted">
            Agendamentos Exibidos
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-salon-gold-light">
            {resumo.total}
          </p>
        </div>

        <div className="rounded-2xl border border-salon-gold/25 bg-salon-surface p-4">
          <p className="text-xs uppercase tracking-wider text-salon-muted">
            Confirmados / Em Atendimento
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-amber-300">
            {resumo.confirmados}
          </p>
        </div>

        <div className="rounded-2xl border border-salon-gold/25 bg-salon-surface p-4">
          <p className="text-xs uppercase tracking-wider text-salon-muted">
            Concluídos
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-emerald-300">
            {resumo.concluidos}
          </p>
        </div>
      </section>

      <section className="space-y-3 rounded-2xl border border-salon-border bg-salon-surface p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <IconSearch className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-salon-muted" />
            <input
              type="search"
              value={busca}
              onChange={(event) => setBusca(event.target.value)}
              placeholder="Buscar por cliente, serviço ou profissional..."
              className="w-full rounded-xl border border-salon-border bg-salon-black/80 py-2.5 pl-10 pr-4 text-sm text-salon-ivory placeholder:text-salon-muted/60 focus:border-salon-gold focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'todos', rotulo: 'Todos' },
              { id: 'hoje', rotulo: 'Hoje' },
              { id: 'data', rotulo: 'Por data' },
            ].map((aba) => (
              <button
                key={aba.id}
                type="button"
                onClick={() => setFiltroPeriodo(aba.id)}
                className={`rounded-xl border px-3 py-2 text-xs font-medium transition ${
                  filtroPeriodo === aba.id
                    ? 'border-salon-gold bg-salon-gold/20 font-semibold text-salon-gold-light'
                    : 'border-salon-border bg-salon-black/70 text-salon-muted hover:text-salon-ivory'
                }`}
              >
                {aba.rotulo}
              </button>
            ))}

            {filtroPeriodo === 'data' ? (
              <input
                type="date"
                value={dataEspecifica}
                onChange={(event) => setDataEspecifica(event.target.value)}
                className="rounded-xl border border-salon-border bg-salon-black/80 px-3 py-2 text-xs text-salon-ivory focus:border-salon-gold focus:outline-none"
              />
            ) : null}

            <select
              value={statusFiltro}
              onChange={(event) => setStatusFiltro(event.target.value)}
              aria-label="Filtrar por status"
              className="rounded-xl border border-salon-border bg-salon-black/80 px-3 py-2 text-xs font-medium text-salon-ivory focus:border-salon-gold focus:outline-none"
            >
              <option value="todos">Todos os status</option>
              {STATUS_AGENDAMENTO.map((st) => (
                <option key={st.valor} value={st.valor}>
                  {st.rotulo}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {carregando ? (
        <div className="space-y-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-24 animate-pulse rounded-2xl border border-salon-border bg-salon-surface"
            />
          ))}
        </div>
      ) : agendamentosFiltrados.length === 0 ? (
        <EmptyState
          Icone={IconScissors}
          titulo="Nenhum agendamento encontrado"
          descricao="Crie um novo agendamento selecionando cliente, serviço, data, horário, profissional e status."
          acao={
            clientes.length > 0 && servicos.length > 0 ? (
              <button
                type="button"
                onClick={abrirNovoAgendamento}
                className="inline-flex items-center gap-2 rounded-xl border border-salon-gold bg-salon-gold/15 px-4 py-2 text-xs font-semibold text-salon-gold-light hover:bg-salon-gold/25"
              >
                <IconPlus className="h-4 w-4" />
                Novo Agendamento
              </button>
            ) : null
          }
        />
      ) : (
        <section className="space-y-3">
          {agendamentosFiltrados.map((agendamento) => {
            const badge =
              STATUS_AGENDAMENTO_MAP[agendamento.status] ||
              STATUS_AGENDAMENTO_MAP.agendado;
            const dataTexto = formatarDataCurta(
              extrairDataLocalInput(agendamento.data_hora)
            );
            const horaTexto = formatarHora(agendamento.data_hora);
            const podeFaturar =
              agendamento.status !== 'concluido' &&
              agendamento.status !== 'cancelado' &&
              agendamento.status !== 'nao_compareceu';

            return (
              <article
                key={agendamento.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-salon-gold/25 bg-salon-surface p-5 transition hover:border-salon-gold/55 lg:flex-row lg:items-center"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div className="flex shrink-0 flex-row items-center gap-3 rounded-xl border border-salon-gold/30 bg-salon-black/70 px-3.5 py-2.5 sm:flex-col sm:items-start sm:gap-1">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-salon-muted">
                      <IconCalendar className="h-3.5 w-3.5 text-salon-gold" />
                      {dataTexto}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-sm font-bold text-salon-gold-light">
                      <IconClock className="h-3.5 w-3.5" />
                      {horaTexto}
                    </span>
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-lg font-bold text-salon-ivory">
                        {agendamento.servico?.nome || 'Serviço'}
                      </h3>
                      <span className="text-xs font-semibold text-salon-gold">
                        {formatarMoeda(agendamento.valor_previsto)}
                      </span>
                    </div>

                    <p className="mt-1 text-xs text-salon-muted">
                      Cliente:{' '}
                      <span className="font-medium text-salon-ivory">
                        {agendamento.cliente?.nome || 'Cliente não informada'}
                      </span>
                      {' • '}
                      Profissional:{' '}
                      <span className="text-salon-ivory/90">
                        {agendamento.profissional || 'A definir'}
                      </span>
                      {' • '}
                      {agendamento.duracao_minutos} min
                    </p>

                    {agendamento.observacoes ? (
                      <p className="mt-1 text-xs italic text-salon-muted">
                        Obs.: {agendamento.observacoes}
                      </p>
                    ) : null}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2.5 lg:justify-end">
                  <select
                    value={agendamento.status}
                    disabled={salvando}
                    aria-label={`Alterar status do agendamento de ${agendamento.cliente?.nome || 'cliente'}`}
                    onChange={(event) =>
                      handleAlterarStatusRapido(agendamento, event.target.value)
                    }
                    className={`rounded-full border px-3 py-1.5 text-xs font-semibold focus:outline-none ${badge.classe}`}
                  >
                    {STATUS_AGENDAMENTO.map((st) => (
                      <option
                        key={st.valor}
                        value={st.valor}
                        className="bg-salon-surface text-salon-ivory"
                      >
                        {st.rotulo}
                      </option>
                    ))}
                  </select>

                  <div className="flex items-center gap-2">
                    {podeFaturar ? (
                      <button
                        type="button"
                        onClick={() => setAgendamentoParaFaturar(agendamento)}
                        className="inline-flex items-center gap-1 rounded-lg border border-salon-gold/50 bg-salon-gold/15 px-2.5 py-1.5 text-xs font-semibold text-salon-gold-light transition hover:bg-salon-gold/25"
                      >
                        <IconDollar className="h-3.5 w-3.5" />
                        Faturar
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => abrirEdicao(agendamento)}
                      className="inline-flex items-center gap-1 rounded-lg border border-salon-border bg-salon-black/70 px-2.5 py-1.5 text-xs font-medium text-salon-ivory transition hover:border-salon-gold/50 hover:text-salon-gold-light"
                    >
                      <IconPencil className="h-3.5 w-3.5" />
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => setAgendamentoParaExcluir(agendamento)}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-500/35 bg-rose-500/10 px-2.5 py-1.5 text-xs font-medium text-rose-300 transition hover:bg-rose-500/20"
                    >
                      <IconTrash className="h-3.5 w-3.5" />
                      Excluir
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

      <ModalDialog
        aberto={modalAberto}
        titulo={agendamentoEditando ? 'Editar Agendamento' : 'Novo Agendamento'}
        subtitulo="Informe cliente, serviço, data, horário, profissional e status"
        onFechar={fecharModal}
      >
        <form noValidate onSubmit={handleSalvar} className="space-y-4">
          {erroForm ? (
            <p
              role="alert"
              className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200"
            >
              {erroForm}
            </p>
          ) : null}

          <div>
            <label className="mb-1.5 block text-xs font-medium text-salon-gold-light">
              Cliente *
            </label>
            <select
              value={form.cliente_id}
              onChange={(event) =>
                atualizarCampo('cliente_id', event.target.value)
              }
              className={`${INPUT_CLASSE} ${
                errosCampo.cliente_id ? 'border-rose-500' : ''
              }`}
            >
              <option value="">Selecione uma cliente...</option>
              {clientes.map((cli) => (
                <option key={cli.id} value={cli.id}>
                  {cli.nome}
                  {cli.telefone ? ` (${cli.telefone})` : ''}
                </option>
              ))}
            </select>
            {errosCampo.cliente_id ? (
              <p className="mt-1 text-xs text-rose-300">
                {errosCampo.cliente_id}
              </p>
            ) : null}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-salon-gold-light">
              Serviço *
            </label>
            <select
              value={form.servico_id}
              onChange={(event) => handleTrocaServico(event.target.value)}
              className={`${INPUT_CLASSE} ${
                errosCampo.servico_id ? 'border-rose-500' : ''
              }`}
            >
              <option value="">Selecione um serviço...</option>
              {servicos.map((srv) => (
                <option key={srv.id} value={srv.id}>
                  {srv.nome} — {formatarMoeda(srv.preco)} ({srv.duracao_minutos}{' '}
                  min)
                </option>
              ))}
            </select>
            {errosCampo.servico_id ? (
              <p className="mt-1 text-xs text-rose-300">
                {errosCampo.servico_id}
              </p>
            ) : null}
          </div>

          {previsaoBaixaForm.possuiRegras ? (
            <div className="rounded-xl border border-salon-border bg-salon-black/60 p-3.5 text-xs">
              <p className="font-semibold uppercase tracking-wider text-salon-gold">
                Baixa Automática de Estoque
              </p>
              {previsaoBaixaForm.podeBaixar ? (
                <ul className="mt-1.5 space-y-1 text-salon-ivory/90">
                  {previsaoBaixaForm.itensPlanejados.map((item) => (
                    <li key={item.produtoId}>
                      • {item.nome}:{' '}
                      <span className="font-semibold text-salon-gold-light">
                        -{item.quantidadeBaixada} {item.unidade}
                      </span>{' '}
                      (disponível: {item.quantidadeAnterior} &rarr;{' '}
                      {item.novaQuantidade} {item.unidade})
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-1 text-rose-300">
                  {previsaoBaixaForm.erros.join(' ')}
                </p>
              )}
            </div>
          ) : null}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-salon-gold-light">
                Data *
              </label>
              <input
                type="date"
                value={form.data}
                onChange={(event) => atualizarCampo('data', event.target.value)}
                className={`${INPUT_CLASSE} ${
                  errosCampo.data ? 'border-rose-500' : ''
                }`}
              />
              {errosCampo.data ? (
                <p className="mt-1 text-xs text-rose-300">{errosCampo.data}</p>
              ) : null}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-salon-gold-light">
                Horário *
              </label>
              <input
                type="time"
                value={form.horario}
                onChange={(event) =>
                  atualizarCampo('horario', event.target.value)
                }
                className={`${INPUT_CLASSE} ${
                  errosCampo.horario ? 'border-rose-500' : ''
                }`}
              />
              {errosCampo.horario ? (
                <p className="mt-1 text-xs text-rose-300">
                  {errosCampo.horario}
                </p>
              ) : null}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-salon-gold-light">
                Profissional *
              </label>
              <input
                type="text"
                list="profissionais-salon"
                value={form.profissional}
                onChange={(event) =>
                  atualizarCampo('profissional', event.target.value)
                }
                placeholder="Nome da profissional"
                className={`${INPUT_CLASSE} ${
                  errosCampo.profissional ? 'border-rose-500' : ''
                }`}
              />
              <datalist id="profissionais-salon">
                {PROFISSIONAIS_SUGERIDOS.map((prof) => (
                  <option key={prof} value={prof} />
                ))}
              </datalist>
              {errosCampo.profissional ? (
                <p className="mt-1 text-xs text-rose-300">
                  {errosCampo.profissional}
                </p>
              ) : null}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-salon-gold-light">
                Status *
              </label>
              <select
                value={form.status}
                onChange={(event) =>
                  atualizarCampo('status', event.target.value)
                }
                className={`${INPUT_CLASSE} ${
                  errosCampo.status ? 'border-rose-500' : ''
                }`}
              >
                {STATUS_AGENDAMENTO.map((st) => (
                  <option key={st.valor} value={st.valor}>
                    {st.rotulo}
                  </option>
                ))}
              </select>
              {errosCampo.status ? (
                <p className="mt-1 text-xs text-rose-300">
                  {errosCampo.status}
                </p>
              ) : null}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-salon-gold-light">
                Duração (min) *
              </label>
              <input
                type="number"
                min="15"
                step="5"
                value={form.duracao_minutos}
                onChange={(event) =>
                  atualizarCampo('duracao_minutos', event.target.value)
                }
                className={`${INPUT_CLASSE} ${
                  errosCampo.duracao_minutos ? 'border-rose-500' : ''
                }`}
              />
              {errosCampo.duracao_minutos ? (
                <p className="mt-1 text-xs text-rose-300">
                  {errosCampo.duracao_minutos}
                </p>
              ) : null}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-salon-gold-light">
                Valor previsto (R$)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.valor_previsto}
                onChange={(event) =>
                  atualizarCampo('valor_previsto', event.target.value)
                }
                className={`${INPUT_CLASSE} ${
                  errosCampo.valor_previsto ? 'border-rose-500' : ''
                }`}
              />
              {errosCampo.valor_previsto ? (
                <p className="mt-1 text-xs text-rose-300">
                  {errosCampo.valor_previsto}
                </p>
              ) : null}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-salon-muted">
              Observações (opcional)
            </label>
            <textarea
              rows={2}
              value={form.observacoes}
              onChange={(event) =>
                atualizarCampo('observacoes', event.target.value)
              }
              placeholder="Detalhes do procedimento ou fórmula..."
              className={INPUT_CLASSE}
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-salon-border pt-4">
            <button
              type="button"
              onClick={fecharModal}
              disabled={salvando}
              className="rounded-xl border border-salon-border bg-salon-black/70 px-4 py-2 text-xs font-medium text-salon-ivory hover:border-salon-gold/40"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={salvando}
              className="rounded-xl border border-salon-gold bg-salon-gold px-5 py-2 text-xs font-bold text-salon-black transition hover:bg-salon-gold-light disabled:opacity-60"
            >
              {salvando
                ? 'Salvando...'
                : agendamentoEditando
                  ? 'Salvar Alterações'
                  : 'Agendar Horário'}
            </button>
          </div>
        </form>
      </ModalDialog>

      <VendaRapidaModal
        aberto={Boolean(agendamentoParaFaturar)}
        agendamentoInicial={agendamentoParaFaturar}
        clientesExternos={clientes}
        servicosExternos={servicos}
        produtosExternos={produtos}
        onFechar={() => setAgendamentoParaFaturar(null)}
        onSucesso={async (venda) => {
          if (!agendamentoParaFaturar) return;
          if (venda) {
            await handleSucessoFaturamento(venda);
          } else {
            await faturarAgendamento({
              agendamento_id: agendamentoParaFaturar.id,
            });
          }
        }}
      />

      <ConfirmDialog
        aberto={Boolean(agendamentoParaExcluir)}
        titulo="Excluir Agendamento"
        mensagem={`Deseja realmente excluir o agendamento de "${agendamentoParaExcluir?.cliente?.nome || 'cliente'}" (${agendamentoParaExcluir?.servico?.nome || 'serviço'})?`}
        carregando={salvando}
        onConfirmar={handleConfirmarExclusao}
        onCancelar={() => setAgendamentoParaExcluir(null)}
      />
    </div>
  );
}
