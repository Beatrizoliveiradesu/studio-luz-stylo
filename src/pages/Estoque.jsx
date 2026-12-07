import { useMemo, useState } from 'react';
import {
  ConfirmDialog,
  EmptyState,
  IconAlertTriangle,
  IconMinus,
  IconPackage,
  IconPencil,
  IconPlus,
  IconRefresh,
  IconSearch,
  IconTrash,
  ModalDialog,
  StatusBanner,
} from '../components';
import { CATEGORIAS_ESTOQUE, UNIDADES_ESTOQUE } from '../constants/salon';
import { useEstoque } from '../hooks';
import { formatarMoeda } from '../utils/formatters';
import { validarProdutoEstoque } from '../utils/validators';

const FORM_INICIAL = {
  nome: '',
  categoria: CATEGORIAS_ESTOQUE[0],
  marca: '',
  sku: '',
  unidade: 'un',
  quantidade_atual: 0,
  estoque_minimo: 2,
  preco_custo: 0,
  preco_venda: 0,
};

const INPUT_CLASSE =
  'w-full rounded-xl border border-salon-border bg-salon-black/80 px-3.5 py-2.5 text-sm text-salon-ivory placeholder:text-salon-muted/60 focus:border-salon-gold focus:outline-none';

/**
 * Tela de gestão e controle de estoque de produtos do Studio Luz & Stylo.
 */
export function Estoque() {
  const {
    produtos,
    carregando,
    salvando,
    erro,
    limparErro,
    recarregar,
    criarProduto,
    atualizarProduto,
    removerProduto,
    ajustarQuantidade,
  } = useEstoque();

  const [busca, setBusca] = useState('');
  const [categoriaFiltro, setCategoriaFiltro] = useState('Todas');
  const [somenteBaixo, setSomenteBaixo] = useState(false);

  const [modalAberto, setModalAberto] = useState(false);
  const [produtoEditando, setProdutoEditando] = useState(null);
  const [form, setForm] = useState(FORM_INICIAL);
  const [errosCampo, setErrosCampo] = useState({});
  const [erroForm, setErroForm] = useState('');
  const [mensagemSucesso, setMensagemSucesso] = useState('');

  const [produtoParaExcluir, setProdutoParaExcluir] = useState(null);

  const resumo = useMemo(() => {
    const baixo = produtos.filter(
      (p) => Number(p.quantidade_atual) <= Number(p.estoque_minimo)
    );
    const esgotados = produtos.filter((p) => Number(p.quantidade_atual) === 0);
    return {
      total: produtos.length,
      baixoCount: baixo.length,
      esgotadosCount: esgotados.length,
      itensBaixos: baixo,
    };
  }, [produtos]);

  const produtosFiltrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();

    return produtos.filter((produto) => {
      if (
        categoriaFiltro !== 'Todas' &&
        produto.categoria !== categoriaFiltro
      ) {
        return false;
      }

      if (
        somenteBaixo &&
        Number(produto.quantidade_atual) > Number(produto.estoque_minimo)
      ) {
        return false;
      }

      if (!termo) return true;

      return [produto.nome, produto.marca, produto.categoria, produto.sku]
        .filter(Boolean)
        .some((campo) => campo.toLowerCase().includes(termo));
    });
  }, [produtos, busca, categoriaFiltro, somenteBaixo]);

  /** Atualiza um campo do formulário e limpa o erro específico correspondente. */
  function atualizarCampo(campo, valor) {
    setForm((prev) => ({ ...prev, [campo]: valor }));
    setErrosCampo((prev) => ({ ...prev, [campo]: undefined }));
  }

  /** Abre o modal em branco para cadastrar um novo produto no estoque. */
  function abrirNovoProduto() {
    setProdutoEditando(null);
    setForm(FORM_INICIAL);
    setErrosCampo({});
    setErroForm('');
    setModalAberto(true);
  }

  /** Preenche o modal com os dados do produto selecionado para edição. */
  function abrirEdicao(produto) {
    setProdutoEditando(produto);
    setForm({
      nome: produto.nome || '',
      categoria: produto.categoria || CATEGORIAS_ESTOQUE[0],
      marca: produto.marca || '',
      sku: produto.sku || '',
      unidade: produto.unidade || 'un',
      quantidade_atual: Number(produto.quantidade_atual ?? 0),
      estoque_minimo: Number(produto.estoque_minimo ?? 0),
      preco_custo: Number(produto.preco_custo ?? 0),
      preco_venda: Number(produto.preco_venda ?? 0),
    });
    setErrosCampo({});
    setErroForm('');
    setModalAberto(true);
  }

  /** Fecha o modal de produto e limpa os estados temporários de validação. */
  function fecharModal() {
    setModalAberto(false);
    setProdutoEditando(null);
    setErrosCampo({});
    setErroForm('');
  }

  /** Valida e envia os dados do produto para criação ou atualização. */
  async function handleSalvar(event) {
    event.preventDefault();

    const { valido, erros } = validarProdutoEstoque(form);
    if (!valido) {
      setErrosCampo(erros);
      setErroForm('Corrija os campos destacados antes de salvar o produto.');
      return;
    }

    const payload = {
      nome: form.nome.trim(),
      categoria: form.categoria,
      marca: form.marca.trim() || null,
      sku: form.sku.trim() || null,
      unidade: form.unidade || 'un',
      quantidade_atual: Math.floor(Number(form.quantidade_atual)),
      estoque_minimo: Math.floor(Number(form.estoque_minimo)),
      preco_custo: Number(form.preco_custo || 0),
      preco_venda: Number(form.preco_venda || 0),
      ativo: true,
    };

    try {
      if (produtoEditando) {
        await atualizarProduto(produtoEditando.id, payload);
        setMensagemSucesso(
          `Produto "${payload.nome}" atualizado com sucesso.`
        );
      } else {
        await criarProduto(payload);
        setMensagemSucesso(
          `Produto "${payload.nome}" cadastrado no estoque.`
        );
      }
      fecharModal();
    } catch (err) {
      setErroForm(err?.message || 'Não foi possível salvar o produto.');
    }
  }

  /** Confirma a remoção definitiva do produto selecionado no estoque. */
  async function handleConfirmarExclusao() {
    if (!produtoParaExcluir) return;
    try {
      const nomeRemovido = produtoParaExcluir.nome;
      await removerProduto(produtoParaExcluir.id);
      setProdutoParaExcluir(null);
      setMensagemSucesso(`Produto "${nomeRemovido}" excluído do estoque.`);
    } catch {
      setProdutoParaExcluir(null);
    }
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-salon-gold">
            Produtos Profissionais do Salão
          </p>
          <h2 className="font-display text-2xl font-bold text-salon-ivory sm:text-3xl">
            Estoque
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
            onClick={abrirNovoProduto}
            className="inline-flex items-center gap-2 rounded-xl border border-salon-gold bg-salon-gold px-4 py-2 text-xs font-bold text-salon-black shadow-lg shadow-salon-gold/20 transition hover:bg-salon-gold-light"
          >
            <IconPlus className="h-4 w-4" />
            Novo Produto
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

      {resumo.baixoCount > 0 && !carregando ? (
        <section
          aria-label="Alerta de estoque baixo"
          className="flex flex-col justify-between gap-3 rounded-2xl border border-amber-500/45 bg-gradient-to-r from-amber-500/15 via-salon-surface to-salon-surface p-4 sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-500/40 bg-amber-500/20 text-amber-300">
              <IconAlertTriangle className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-amber-200">
                Alerta de estoque baixo: {resumo.baixoCount}{' '}
                {resumo.baixoCount === 1
                  ? 'produto precisa de reposição'
                  : 'produtos precisam de reposição'}
              </p>
              <p className="mt-0.5 text-xs text-salon-muted">
                {resumo.itensBaixos
                  .slice(0, 3)
                  .map(
                    (p) =>
                      `${p.nome} (${p.quantidade_atual}/${p.estoque_minimo} ${p.unidade || 'un'})`
                  )
                  .join(' • ')}
                {resumo.baixoCount > 3 ? ` e mais ${resumo.baixoCount - 3}` : ''}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSomenteBaixo((atual) => !atual)}
            className={`shrink-0 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
              somenteBaixo
                ? 'border-salon-gold bg-salon-gold text-salon-black'
                : 'border-amber-400/45 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
            }`}
          >
            {somenteBaixo ? 'Mostrar todos' : 'Filtrar estoque baixo'}
          </button>
        </section>
      ) : null}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-salon-gold/25 bg-salon-surface p-4">
          <p className="text-xs uppercase tracking-wider text-salon-muted">
            Itens Cadastrados
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-salon-ivory">
            {resumo.total}
          </p>
        </div>

        <div className="rounded-2xl border border-amber-500/35 bg-salon-surface p-4">
          <p className="text-xs uppercase tracking-wider text-salon-muted">
            Em Estoque Baixo
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-amber-300">
            {resumo.baixoCount}
          </p>
        </div>

        <div className="rounded-2xl border border-rose-500/35 bg-salon-surface p-4">
          <p className="text-xs uppercase tracking-wider text-salon-muted">
            Itens Esgotados
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-rose-300">
            {resumo.esgotadosCount}
          </p>
        </div>
      </section>

      <section className="space-y-3 rounded-2xl border border-salon-border bg-salon-surface p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <IconSearch className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-salon-muted" />
            <input
              type="search"
              value={busca}
              onChange={(event) => setBusca(event.target.value)}
              placeholder="Buscar por nome, marca, categoria ou SKU..."
              className="w-full rounded-xl border border-salon-border bg-salon-black/80 py-2.5 pl-10 pr-4 text-sm text-salon-ivory placeholder:text-salon-muted/60 focus:border-salon-gold focus:outline-none"
            />
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-salon-border bg-salon-black/70 px-3.5 py-2.5 text-xs text-salon-ivory">
            <input
              type="checkbox"
              checked={somenteBaixo}
              onChange={(event) => setSomenteBaixo(event.target.checked)}
              className="accent-salon-gold"
            />
            Somente estoque baixo
          </label>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {['Todas', ...CATEGORIAS_ESTOQUE].map((categoria) => {
            const selecionada = categoriaFiltro === categoria;
            return (
              <button
                key={categoria}
                type="button"
                onClick={() => setCategoriaFiltro(categoria)}
                className={`shrink-0 rounded-full px-3 py-1 text-xs transition ${
                  selecionada
                    ? 'border border-salon-gold bg-salon-gold/20 font-semibold text-salon-gold-light'
                    : 'border border-salon-border bg-salon-black/60 text-salon-muted hover:border-salon-gold/40 hover:text-salon-ivory'
                }`}
              >
                {categoria}
              </button>
            );
          })}
        </div>
      </section>

      {carregando ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-40 animate-pulse rounded-2xl border border-salon-border bg-salon-surface"
            />
          ))}
        </div>
      ) : produtosFiltrados.length === 0 ? (
        <EmptyState
          Icone={IconPackage}
          titulo="Nenhum produto encontrado"
          descricao="Cadastre tintas, oxigenadas, pós descolorantes, máscaras, progressivas, esmaltes, hennas ou ajuste os filtros."
          acao={
            <button
              type="button"
              onClick={abrirNovoProduto}
              className="inline-flex items-center gap-2 rounded-xl border border-salon-gold bg-salon-gold/15 px-4 py-2 text-xs font-semibold text-salon-gold-light hover:bg-salon-gold/25"
            >
              <IconPlus className="h-4 w-4" />
              Cadastrar Produto
            </button>
          }
        />
      ) : (
        <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {produtosFiltrados.map((produto) => {
            const qtd = Number(produto.quantidade_atual || 0);
            const min = Number(produto.estoque_minimo || 0);
            const esgotado = qtd === 0;
            const estoqueBaixo = qtd <= min;

            const statusBadge = esgotado
              ? {
                  rotulo: 'Esgotado',
                  classe: 'border-rose-500/40 bg-rose-500/15 text-rose-300',
                }
              : estoqueBaixo
                ? {
                    rotulo: 'Estoque baixo',
                    classe: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
                  }
                : {
                    rotulo: 'Normal',
                    classe:
                      'border-emerald-500/35 bg-emerald-500/10 text-emerald-300',
                  };

            return (
              <article
                key={produto.id}
                className={`flex flex-col justify-between rounded-2xl border bg-salon-surface p-5 transition ${
                  esgotado
                    ? 'border-rose-500/40'
                    : estoqueBaixo
                      ? 'border-amber-500/45'
                      : 'border-salon-gold/25 hover:border-salon-gold/55'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <span className="inline-block rounded-full border border-salon-gold/30 bg-salon-gold/10 px-2.5 py-0.5 text-[11px] font-medium text-salon-gold-light">
                        {produto.categoria || 'Outros'}
                      </span>
                      <h3 className="mt-2 truncate font-display text-lg font-bold text-salon-ivory">
                        {produto.nome}
                      </h3>
                      <p className="mt-0.5 text-xs text-salon-muted">
                        {[
                          produto.marca,
                          produto.sku ? `SKU: ${produto.sku}` : null,
                        ]
                          .filter(Boolean)
                          .join(' • ') || 'Uso profissional no salão'}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusBadge.classe}`}
                    >
                      {statusBadge.rotulo}
                    </span>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-salon-border bg-salon-black/60 px-4 py-3">
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-salon-muted">
                        Quantidade / Mínimo
                      </p>
                      <p className="mt-0.5 text-base font-bold text-salon-ivory">
                        {qtd}{' '}
                        <span className="text-xs font-normal text-salon-muted">
                          / min. {min} {produto.unidade || 'un'}
                        </span>
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => ajustarQuantidade(produto, -1)}
                        disabled={salvando || qtd <= 0}
                        aria-label={`Diminuir quantidade de ${produto.nome}`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-salon-border bg-salon-elevated text-salon-ivory transition hover:border-salon-gold/50 disabled:opacity-40"
                      >
                        <IconMinus className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => ajustarQuantidade(produto, 1)}
                        disabled={salvando}
                        aria-label={`Aumentar quantidade de ${produto.nome}`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-salon-gold/40 bg-salon-gold/15 text-salon-gold-light transition hover:bg-salon-gold/25 disabled:opacity-40"
                      >
                        <IconPlus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-salon-border pt-3 text-xs">
                  <div className="text-salon-muted">
                    Custo:{' '}
                    <span className="text-salon-ivory">
                      {formatarMoeda(produto.preco_custo)}
                    </span>
                    {Number(produto.preco_venda) > 0 ? (
                      <>
                        {' • '}Venda:{' '}
                        <span className="text-salon-gold">
                          {formatarMoeda(produto.preco_venda)}
                        </span>
                      </>
                    ) : null}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => abrirEdicao(produto)}
                      className="inline-flex items-center gap-1 rounded-lg border border-salon-border bg-salon-black/70 px-2.5 py-1.5 text-xs font-medium text-salon-ivory transition hover:border-salon-gold/50 hover:text-salon-gold-light"
                    >
                      <IconPencil className="h-3.5 w-3.5" />
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => setProdutoParaExcluir(produto)}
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
        titulo={produtoEditando ? 'Editar Produto' : 'Novo Produto'}
        subtitulo="Controle de produtos de cabelo, unhas e estética do salão"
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
              Nome do produto *
            </label>
            <input
              type="text"
              value={form.nome}
              onChange={(event) => atualizarCampo('nome', event.target.value)}
              placeholder="Ex.: Tinta Louro Dourado 8.3"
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
                Categoria *
              </label>
              <select
                value={form.categoria}
                onChange={(event) =>
                  atualizarCampo('categoria', event.target.value)
                }
                className={`${INPUT_CLASSE} ${
                  errosCampo.categoria ? 'border-rose-500' : ''
                }`}
              >
                {CATEGORIAS_ESTOQUE.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              {errosCampo.categoria ? (
                <p className="mt-1 text-xs text-rose-300">
                  {errosCampo.categoria}
                </p>
              ) : null}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-salon-gold-light">
                Unidade *
              </label>
              <select
                value={form.unidade}
                onChange={(event) =>
                  atualizarCampo('unidade', event.target.value)
                }
                className={`${INPUT_CLASSE} ${
                  errosCampo.unidade ? 'border-rose-500' : ''
                }`}
              >
                {UNIDADES_ESTOQUE.map((un) => (
                  <option key={un.valor} value={un.valor}>
                    {un.rotulo}
                  </option>
                ))}
              </select>
              {errosCampo.unidade ? (
                <p className="mt-1 text-xs text-rose-300">
                  {errosCampo.unidade}
                </p>
              ) : null}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-salon-gold-light">
                Marca
              </label>
              <input
                type="text"
                value={form.marca}
                onChange={(event) => atualizarCampo('marca', event.target.value)}
                placeholder="Ex.: Luz Pro"
                className={INPUT_CLASSE}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-salon-gold-light">
                Código / SKU
              </label>
              <input
                type="text"
                value={form.sku}
                onChange={(event) => atualizarCampo('sku', event.target.value)}
                placeholder="Ex.: TNT-830"
                className={`${INPUT_CLASSE} ${
                  errosCampo.sku ? 'border-rose-500' : ''
                }`}
              />
              {errosCampo.sku ? (
                <p className="mt-1 text-xs text-rose-300">{errosCampo.sku}</p>
              ) : null}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-salon-gold-light">
                Quantidade atual *
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={form.quantidade_atual}
                onChange={(event) =>
                  atualizarCampo('quantidade_atual', event.target.value)
                }
                className={`${INPUT_CLASSE} ${
                  errosCampo.quantidade_atual ? 'border-rose-500' : ''
                }`}
              />
              {errosCampo.quantidade_atual ? (
                <p className="mt-1 text-xs text-rose-300">
                  {errosCampo.quantidade_atual}
                </p>
              ) : null}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-salon-gold-light">
                Estoque mínimo *
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={form.estoque_minimo}
                onChange={(event) =>
                  atualizarCampo('estoque_minimo', event.target.value)
                }
                className={`${INPUT_CLASSE} ${
                  errosCampo.estoque_minimo ? 'border-rose-500' : ''
                }`}
              />
              {errosCampo.estoque_minimo ? (
                <p className="mt-1 text-xs text-rose-300">
                  {errosCampo.estoque_minimo}
                </p>
              ) : null}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-salon-gold-light">
                Preço de custo (R$)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.preco_custo}
                onChange={(event) =>
                  atualizarCampo('preco_custo', event.target.value)
                }
                className={`${INPUT_CLASSE} ${
                  errosCampo.preco_custo ? 'border-rose-500' : ''
                }`}
              />
              {errosCampo.preco_custo ? (
                <p className="mt-1 text-xs text-rose-300">
                  {errosCampo.preco_custo}
                </p>
              ) : null}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-salon-gold-light">
                Preço de venda (R$)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.preco_venda}
                onChange={(event) =>
                  atualizarCampo('preco_venda', event.target.value)
                }
                className={`${INPUT_CLASSE} ${
                  errosCampo.preco_venda ? 'border-rose-500' : ''
                }`}
              />
              {errosCampo.preco_venda ? (
                <p className="mt-1 text-xs text-rose-300">
                  {errosCampo.preco_venda}
                </p>
              ) : null}
            </div>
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
                : produtoEditando
                  ? 'Salvar Alterações'
                  : 'Cadastrar Produto'}
            </button>
          </div>
        </form>
      </ModalDialog>

      <ConfirmDialog
        aberto={Boolean(produtoParaExcluir)}
        titulo="Excluir Produto"
        mensagem={`Deseja realmente excluir "${produtoParaExcluir?.nome}" do estoque?`}
        carregando={salvando}
        onConfirmar={handleConfirmarExclusao}
        onCancelar={() => setProdutoParaExcluir(null)}
      />
    </div>
  );
}
