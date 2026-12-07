import { useMemo, useState } from 'react';
import {
  ConfirmDialog,
  EmptyState,
  IconCalendar,
  IconPencil,
  IconPhone,
  IconPlus,
  IconRefresh,
  IconSearch,
  IconTrash,
  IconUsers,
  ModalDialog,
  StatusBanner,
} from '../components';
import { useClientes } from '../hooks';
import { formatarDataCurta, obterHojeInput } from '../utils/formatters';
import { aplicarMascaraTelefone, validarCliente } from '../utils/validators';

const FORM_INICIAL = {
  nome: '',
  telefone: '',
  ultima_visita: '',
  historico: '',
  email: '',
};

const INPUT_CLASSE =
  'w-full rounded-xl border border-salon-border bg-salon-black/80 px-3.5 py-2.5 text-sm text-salon-ivory placeholder:text-salon-muted/60 focus:border-salon-gold focus:outline-none';

/**
 * Extrai até duas letras iniciais do nome da cliente para o avatar do cartão.
 */
function obterIniciais(nome) {
  const partes = (nome || '').trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return 'CL';
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
  return `${partes[0][0]}${partes[partes.length - 1][0]}`.toUpperCase();
}

/**
 * Tela de gestão de clientes com telefone, histórico e última visita.
 */
export function Clientes() {
  const {
    clientes,
    carregando,
    salvando,
    erro,
    limparErro,
    recarregar,
    criarCliente,
    atualizarCliente,
    removerCliente,
  } = useClientes();

  const [busca, setBusca] = useState('');
  const [ordenacao, setOrdenacao] = useState('nome');

  const [modalAberto, setModalAberto] = useState(false);
  const [clienteEditando, setClienteEditando] = useState(null);
  const [form, setForm] = useState(FORM_INICIAL);
  const [errosCampo, setErrosCampo] = useState({});
  const [erroForm, setErroForm] = useState('');
  const [mensagemSucesso, setMensagemSucesso] = useState('');

  const [clienteParaExcluir, setClienteParaExcluir] = useState(null);

  const resumo = useMemo(() => {
    const limite30Dias = new Date();
    limite30Dias.setDate(limite30Dias.getDate() - 30);

    const visitasRecentes = clientes.filter((c) => {
      if (!c.ultima_visita) return false;
      const data = new Date(`${c.ultima_visita}T12:00:00`);
      return !Number.isNaN(data.getTime()) && data >= limite30Dias;
    }).length;

    const comHistorico = clientes.filter(
      (c) => (c.historico || c.observacoes || '').trim().length > 0
    ).length;

    return {
      total: clientes.length,
      visitasRecentes,
      comHistorico,
    };
  }, [clientes]);

  const clientesFiltrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();

    const filtrados = clientes.filter((cliente) => {
      if (!termo) return true;
      return [
        cliente.nome,
        cliente.telefone,
        cliente.historico,
        cliente.observacoes,
        cliente.email,
      ]
        .filter(Boolean)
        .some((campo) => campo.toLowerCase().includes(termo));
    });

    return [...filtrados].sort((a, b) => {
      if (ordenacao === 'ultima_visita') {
        const va = a.ultima_visita || '0000-00-00';
        const vb = b.ultima_visita || '0000-00-00';
        return vb.localeCompare(va);
      }
      return (a.nome || '').localeCompare(b.nome || '', 'pt-BR');
    });
  }, [clientes, busca, ordenacao]);

  /** Atualiza um campo do formulário e limpa o erro específico correspondente. */
  function atualizarCampo(campo, valor) {
    setForm((prev) => ({ ...prev, [campo]: valor }));
    setErrosCampo((prev) => ({ ...prev, [campo]: undefined }));
  }

  /** Abre o modal em branco para cadastrar uma nova cliente. */
  function abrirNovaCliente() {
    setClienteEditando(null);
    setForm({ ...FORM_INICIAL, ultima_visita: obterHojeInput() });
    setErrosCampo({});
    setErroForm('');
    setModalAberto(true);
  }

  /** Abre o modal preenchido com os dados da cliente escolhida para edição. */
  function abrirEdicao(cliente) {
    setClienteEditando(cliente);
    setForm({
      nome: cliente.nome || '',
      telefone: cliente.telefone || '',
      ultima_visita: cliente.ultima_visita || '',
      historico: cliente.historico || cliente.observacoes || '',
      email: cliente.email || '',
    });
    setErrosCampo({});
    setErroForm('');
    setModalAberto(true);
  }

  /** Fecha o modal de cliente e limpa mensagens de validação. */
  function fecharModal() {
    setModalAberto(false);
    setClienteEditando(null);
    setErrosCampo({});
    setErroForm('');
  }

  /** Valida os campos do formulário e persiste a criação ou atualização da cliente. */
  async function handleSalvar(event) {
    event.preventDefault();

    const { valido, erros } = validarCliente(form);
    if (!valido) {
      setErrosCampo(erros);
      setErroForm('Corrija os campos destacados antes de salvar a cliente.');
      return;
    }

    const historicoLimpo = form.historico.trim() || null;

    const payload = {
      nome: form.nome.trim(),
      telefone: form.telefone.trim(),
      ultima_visita: form.ultima_visita || null,
      historico: historicoLimpo,
      observacoes: historicoLimpo,
      email: form.email.trim() || null,
      ativo: true,
    };

    try {
      if (clienteEditando) {
        await atualizarCliente(clienteEditando.id, payload);
        setMensagemSucesso(`Cadastro de "${payload.nome}" atualizado.`);
      } else {
        await criarCliente(payload);
        setMensagemSucesso(`Cliente "${payload.nome}" cadastrada com sucesso.`);
      }
      fecharModal();
    } catch (err) {
      setErroForm(err?.message || 'Não foi possível salvar a cliente.');
    }
  }

  /** Confirma a exclusão da cliente selecionada. */
  async function handleConfirmarExclusao() {
    if (!clienteParaExcluir) return;
    try {
      const nomeRemovido = clienteParaExcluir.nome;
      await removerCliente(clienteParaExcluir.id);
      setClienteParaExcluir(null);
      setMensagemSucesso(`Cliente "${nomeRemovido}" removida do cadastro.`);
    } catch {
      setClienteParaExcluir(null);
    }
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-salon-gold">
            Relacionamento e Histórico
          </p>
          <h2 className="font-display text-2xl font-bold text-salon-ivory sm:text-3xl">
            Clientes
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
            onClick={abrirNovaCliente}
            className="inline-flex items-center gap-2 rounded-xl border border-salon-gold bg-salon-gold px-4 py-2 text-xs font-bold text-salon-black shadow-lg shadow-salon-gold/20 transition hover:bg-salon-gold-light"
          >
            <IconPlus className="h-4 w-4" />
            Nova Cliente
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

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-salon-gold/25 bg-salon-surface p-4">
          <p className="text-xs uppercase tracking-wider text-salon-muted">
            Total de Clientes
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-salon-gold-light">
            {resumo.total}
          </p>
        </div>

        <div className="rounded-2xl border border-salon-gold/25 bg-salon-surface p-4">
          <p className="text-xs uppercase tracking-wider text-salon-muted">
            Visitas nos Últimos 30 Dias
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-salon-ivory">
            {resumo.visitasRecentes}
          </p>
        </div>

        <div className="rounded-2xl border border-salon-gold/25 bg-salon-surface p-4">
          <p className="text-xs uppercase tracking-wider text-salon-muted">
            Com Histórico Registrado
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-salon-ivory">
            {resumo.comHistorico}
          </p>
        </div>
      </section>

      <section className="flex flex-col gap-3 rounded-2xl border border-salon-border bg-salon-surface p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <IconSearch className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-salon-muted" />
          <input
            type="search"
            value={busca}
            onChange={(event) => setBusca(event.target.value)}
            placeholder="Buscar por nome, telefone ou histórico..."
            className="w-full rounded-xl border border-salon-border bg-salon-black/80 py-2.5 pl-10 pr-4 text-sm text-salon-ivory placeholder:text-salon-muted/60 focus:border-salon-gold focus:outline-none"
          />
        </div>

        <select
          value={ordenacao}
          onChange={(event) => setOrdenacao(event.target.value)}
          aria-label="Ordenar clientes"
          className="rounded-xl border border-salon-border bg-salon-black/80 px-3.5 py-2.5 text-xs font-medium text-salon-ivory focus:border-salon-gold focus:outline-none"
        >
          <option value="nome">Ordenar: Nome (A-Z)</option>
          <option value="ultima_visita">Ordenar: Última visita</option>
        </select>
      </section>

      {carregando ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-44 animate-pulse rounded-2xl border border-salon-border bg-salon-surface"
            />
          ))}
        </div>
      ) : clientesFiltrados.length === 0 ? (
        <EmptyState
          Icone={IconUsers}
          titulo="Nenhuma cliente encontrada"
          descricao="Cadastre as clientes do salão com telefone, histórico de procedimentos e data da última visita."
          acao={
            <button
              type="button"
              onClick={abrirNovaCliente}
              className="inline-flex items-center gap-2 rounded-xl border border-salon-gold bg-salon-gold/15 px-4 py-2 text-xs font-semibold text-salon-gold-light hover:bg-salon-gold/25"
            >
              <IconPlus className="h-4 w-4" />
              Cadastrar Cliente
            </button>
          }
        />
      ) : (
        <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {clientesFiltrados.map((cliente) => {
            const textoHistorico =
              cliente.historico || cliente.observacoes || '';
            const ultimaVisita = formatarDataCurta(cliente.ultima_visita);

            return (
              <article
                key={cliente.id}
                className="flex flex-col justify-between rounded-2xl border border-salon-gold/25 bg-salon-surface p-5 transition hover:border-salon-gold/55"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-salon-gold/50 bg-salon-gold/15 font-display text-sm font-bold text-salon-gold-light">
                        {obterIniciais(cliente.nome)}
                      </div>
                      <div className="min-w-0">
                        <h3 className="truncate font-display text-lg font-bold text-salon-ivory">
                          {cliente.nome}
                        </h3>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-salon-muted">
                          <span className="inline-flex items-center gap-1">
                            <IconPhone className="h-3.5 w-3.5 text-salon-gold" />
                            {cliente.telefone || 'Sem telefone'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-salon-gold/30 bg-salon-gold/10 px-3 py-1 text-[11px] font-medium text-salon-gold-light">
                      <IconCalendar className="h-3 w-3" />
                      {ultimaVisita ? `Visita: ${ultimaVisita}` : 'Sem visita'}
                    </span>
                  </div>

                  <div className="mt-4 rounded-xl border border-salon-border bg-salon-black/60 p-3.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-salon-gold">
                      Histórico
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-salon-ivory/85">
                      {textoHistorico ||
                        'Nenhum histórico de procedimentos ou preferências registrado ainda.'}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-salon-border pt-3 text-xs">
                  <span className="truncate text-salon-muted">
                    {cliente.email || 'Studio Luz & Stylo'}
                  </span>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => abrirEdicao(cliente)}
                      className="inline-flex items-center gap-1 rounded-lg border border-salon-border bg-salon-black/70 px-2.5 py-1.5 text-xs font-medium text-salon-ivory transition hover:border-salon-gold/50 hover:text-salon-gold-light"
                    >
                      <IconPencil className="h-3.5 w-3.5" />
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => setClienteParaExcluir(cliente)}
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
        titulo={clienteEditando ? 'Editar Cliente' : 'Nova Cliente'}
        subtitulo="Cadastro completo com telefone, histórico e última visita"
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
              Nome completo *
            </label>
            <input
              type="text"
              value={form.nome}
              onChange={(event) => atualizarCampo('nome', event.target.value)}
              placeholder="Ex.: Camila Andrade"
              className={`${INPUT_CLASSE} ${
                errosCampo.nome ? 'border-rose-500' : ''
              }`}
            />
            {errosCampo.nome ? (
              <p className="mt-1 text-xs text-rose-300">{errosCampo.nome}</p>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-salon-gold-light">
                Telefone / WhatsApp *
              </label>
              <input
                type="tel"
                value={form.telefone}
                onChange={(event) =>
                  atualizarCampo(
                    'telefone',
                    aplicarMascaraTelefone(event.target.value)
                  )
                }
                placeholder="(11) 99999-9999"
                className={`${INPUT_CLASSE} ${
                  errosCampo.telefone ? 'border-rose-500' : ''
                }`}
              />
              {errosCampo.telefone ? (
                <p className="mt-1 text-xs text-rose-300">
                  {errosCampo.telefone}
                </p>
              ) : null}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-salon-gold-light">
                Última visita
              </label>
              <input
                type="date"
                value={form.ultima_visita}
                onChange={(event) =>
                  atualizarCampo('ultima_visita', event.target.value)
                }
                className={`${INPUT_CLASSE} ${
                  errosCampo.ultima_visita ? 'border-rose-500' : ''
                }`}
              />
              {errosCampo.ultima_visita ? (
                <p className="mt-1 text-xs text-rose-300">
                  {errosCampo.ultima_visita}
                </p>
              ) : null}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-salon-gold-light">
              Histórico (procedimentos, fórmulas e preferências)
            </label>
            <textarea
              rows={4}
              value={form.historico}
              onChange={(event) =>
                atualizarCampo('historico', event.target.value)
              }
              placeholder="Ex.: Tonalizante 8.3 + oxigenada 20 vol, cronograma capilar quinzenal..."
              className={INPUT_CLASSE}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-salon-muted">
              E-mail (opcional)
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(event) => atualizarCampo('email', event.target.value)}
              placeholder="cliente@email.com"
              className={`${INPUT_CLASSE} ${
                errosCampo.email ? 'border-rose-500' : ''
              }`}
            />
            {errosCampo.email ? (
              <p className="mt-1 text-xs text-rose-300">{errosCampo.email}</p>
            ) : null}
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
                : clienteEditando
                  ? 'Salvar Alterações'
                  : 'Cadastrar Cliente'}
            </button>
          </div>
        </form>
      </ModalDialog>

      <ConfirmDialog
        aberto={Boolean(clienteParaExcluir)}
        titulo="Excluir Cliente"
        mensagem={`Deseja realmente excluir "${clienteParaExcluir?.nome}" do cadastro?`}
        carregando={salvando}
        onConfirmar={handleConfirmarExclusao}
        onCancelar={() => setClienteParaExcluir(null)}
      />
    </div>
  );
}
