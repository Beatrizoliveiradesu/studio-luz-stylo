import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  baixarEstoque,
  estaComEstoqueBaixo,
  planejarBaixaEstoqueServico,
  verificarEstoqueBaixo,
} from '../src/services/estoqueConsumoService.js';

/** Cria uma lista padrão de produtos de salão para os testes unitários. */
function criarProdutosBase() {
  return [
    {
      id: 'p-tinta',
      nome: 'Tinta Louro Dourado 8.3',
      categoria: 'Tinta',
      unidade: 'un',
      quantidade_atual: 6,
      estoque_minimo: 4,
      ativo: true,
    },
    {
      id: 'p-oxi',
      nome: 'Oxigenada Cremosa 30 Vol 900ml',
      categoria: 'Oxigenada',
      unidade: 'fr',
      quantidade_atual: 2,
      estoque_minimo: 5,
      ativo: true,
    },
    {
      id: 'p-po',
      nome: 'Pó Descolorante Platinum 500g',
      categoria: 'Pó Descolorante',
      unidade: 'un',
      quantidade_atual: 3,
      estoque_minimo: 3,
      ativo: true,
    },
    {
      id: 'p-prog',
      nome: 'Progressiva Orgânica Gold 1L',
      categoria: 'Progressiva',
      unidade: 'fr',
      quantidade_atual: 4,
      estoque_minimo: 2,
      ativo: true,
    },
    {
      id: 'p-gel',
      nome: 'Gel Construtor Nude Hard 24g',
      categoria: 'Gel',
      unidade: 'un',
      quantidade_atual: 0,
      estoque_minimo: 3,
      ativo: true,
    },
    {
      id: 'p-inativo',
      nome: 'Esmalte Descontinuado',
      categoria: 'Esmalte',
      unidade: 'fr',
      quantidade_atual: 0,
      estoque_minimo: 5,
      ativo: false,
    },
  ];
}

describe('verificarEstoqueBaixo e estaComEstoqueBaixo', () => {
  /** Identifica corretamente itens no limite mínimo, abaixo ou esgotados. */
  it('identifica produtos ativos com quantidade igual ou menor que o estoque mínimo', () => {
    const produtos = criarProdutosBase();
    const alertas = verificarEstoqueBaixo(produtos);

    assert.deepEqual(
      alertas.map((p) => p.id),
      ['p-gel', 'p-oxi', 'p-po']
    );
  });

  /** Garante que itens esgotados (saldo 0) tenham prioridade máxima na ordenação. */
  it('ordena produtos esgotados antes de outros itens com mesmo déficit', () => {
    const lista = [
      {
        id: 'a',
        nome: 'Máscara Cronograma',
        quantidade_atual: 1,
        estoque_minimo: 4,
        ativo: true,
      },
      {
        id: 'b',
        nome: 'Henna Castanho',
        quantidade_atual: 0,
        estoque_minimo: 1,
        ativo: true,
      },
    ];

    const alertas = verificarEstoqueBaixo(lista);
    assert.deepEqual(
      alertas.map((p) => p.id),
      ['b', 'a']
    );
  });

  /** Garante que produtos com estoque_minimo indefinido não quebrem a comparação. */
  it('trata estoque_minimo indefinido como zero sem gerar NaN', () => {
    const alertas = verificarEstoqueBaixo([
      { id: 'sem-min', nome: 'Esmalte', quantidade_atual: 0, ativo: true },
      { id: 'com-saldo', nome: 'Tinta', quantidade_atual: 2, ativo: true },
    ]);

    assert.deepEqual(
      alertas.map((p) => p.id),
      ['sem-min']
    );
    assert.equal(
      estaComEstoqueBaixo({ nome: 'Teste', quantidade_atual: 0, ativo: true }),
      true
    );
    assert.equal(
      estaComEstoqueBaixo({ nome: 'Teste', quantidade_atual: 1, ativo: false }),
      false
    );
  });

  /** Valida rejeição de entrada inválida em verificarEstoqueBaixo. */
  it('lança erro quando o parâmetro não é um array', () => {
    assert.throws(
      () => verificarEstoqueBaixo(null),
      /lista de produtos deve ser um array/i
    );
  });
});

describe('baixarEstoque', () => {
  /** Regra: Mechas deve baixar Pó Descolorante e Oxigenada simultaneamente. */
  it('baixa pó descolorante e oxigenada ao executar serviço de Mechas', () => {
    const produtos = criarProdutosBase();
    const { produtosAtualizados, baixas, alertasEstoqueBaixo } = baixarEstoque(
      produtos,
      'Mechas Iluminadas Stylo'
    );

    assert.equal(baixas.length, 2);
    assert.deepEqual(
      baixas.map((b) => ({
        categoria: b.categoria,
        baixada: b.quantidadeBaixada,
        nova: b.novaQuantidade,
      })),
      [
        { categoria: 'Pó Descolorante', baixada: 1, nova: 2 },
        { categoria: 'Oxigenada', baixada: 1, nova: 1 },
      ]
    );

    // Mantém imutabilidade do array original
    assert.equal(
      produtos.find((p) => p.id === 'p-po').quantidade_atual,
      3
    );
    assert.equal(
      produtosAtualizados.find((p) => p.id === 'p-po').quantidade_atual,
      2
    );
    assert.equal(
      produtosAtualizados.find((p) => p.id === 'p-oxi').quantidade_atual,
      1
    );
    assert.ok(alertasEstoqueBaixo.some((p) => p.id === 'p-po'));
  });

  /** Regra: Progressiva deve baixar produto da categoria Progressiva. */
  it('baixa produto de progressiva ao executar serviço de Progressiva', () => {
    const produtos = criarProdutosBase();
    const { produtosAtualizados, baixas } = baixarEstoque(produtos, {
      nome: 'Progressiva Orgânica',
    });

    assert.equal(baixas.length, 1);
    assert.equal(baixas[0].categoria, 'Progressiva');
    assert.equal(baixas[0].novaQuantidade, 3);
    assert.equal(
      produtosAtualizados.find((p) => p.id === 'p-prog').quantidade_atual,
      3
    );
  });

  /** Garante prioridade para categoria exata antes de correspondência parcial no nome. */
  it('prioriza categoria exata em vez de item de outra categoria com nome parecido', () => {
    const produtos = [
      {
        id: 'shampoo',
        nome: 'Shampoo Pós-Progressiva 1L',
        categoria: 'Outros',
        quantidade_atual: 15,
        estoque_minimo: 2,
        ativo: true,
      },
      {
        id: 'prog-real',
        nome: 'Alisamento Gold 1L',
        categoria: 'Progressiva',
        quantidade_atual: 2,
        estoque_minimo: 1,
        ativo: true,
      },
    ];

    const { baixas } = baixarEstoque(produtos, 'Progressiva Orgânica');
    assert.equal(baixas[0].produtoId, 'prog-real');
    assert.equal(baixas[0].novaQuantidade, 1);
  });

  /** Permite baixa explícita por produtoId ou categoria mesmo em objetos simples sem id. */
  it('permite baixa explícita por produtoId ou categoria com quantidade informada', () => {
    const semId = [
      { nome: 'Henna Média', categoria: 'Henna', quantidade_atual: 5, estoque_minimo: 2, ativo: true },
    ];
    const resultadoCat = baixarEstoque(semId, {
      categoria: 'Henna',
      quantidade: 2,
    });
    assert.equal(resultadoCat.produtosAtualizados[0].quantidade_atual, 3);

    const comId = criarProdutosBase();
    const resultadoId = baixarEstoque(comId, {
      produtoId: 'p-tinta',
      quantidade: 3,
    });
    assert.equal(
      resultadoId.produtosAtualizados.find((p) => p.id === 'p-tinta')
        .quantidade_atual,
      3
    );
  });

  /** Garante atomicidade e erro claro quando algum produto não possui saldo suficiente. */
  it('lança erro e não altera saldos quando falta estoque em um dos itens do serviço', () => {
    const produtos = criarProdutosBase().map((p) =>
      p.id === 'p-oxi' ? { ...p, quantidade_atual: 0 } : p
    );

    assert.throws(
      () => baixarEstoque(produtos, 'Mechas Iluminadas Stylo'),
      /Estoque insuficiente/i
    );
    // O Pó Descolorante não deve ter sido reduzido pela metade da operação
    assert.equal(
      produtos.find((p) => p.id === 'p-po').quantidade_atual,
      3
    );
  });

  /** Rejeita quantidade inválida e produtos ausentes ou inativos. */
  it('lança erro para quantidade inválida ou produto inexistente/inativo', () => {
    const produtos = criarProdutosBase();

    assert.throws(
      () => baixarEstoque(produtos, { produtoId: 'p-tinta', quantidade: 0 }),
      /inteiro positivo/i
    );
    assert.throws(
      () => baixarEstoque(produtos, { produtoId: 'p-tinta', quantidade: -1 }),
      /inteiro positivo/i
    );
    assert.throws(
      () => baixarEstoque(produtos, { produtoId: 'p-inativo', quantidade: 1 }),
      /não encontrado ou inativo/i
    );
    assert.throws(
      () => baixarEstoque(produtos, 'Manicure & Pedicure'),
      /Nenhum produto ativo encontrado/i
    );
  });

  /** Permite concluir venda sem bloquear quando algum produto está zerado, emitindo aviso. */
  it('não bloqueia quando permitirEstoqueZero está ativo e emite aviso de estoque baixo', () => {
    const produtos = criarProdutosBase().map((p) =>
      p.id === 'p-po' ? { ...p, quantidade_atual: 0 } : p
    );

    const plano = planejarBaixaEstoqueServico(
      { nome: 'Mechas Iluminadas Stylo' },
      produtos,
      { permitirEstoqueZero: true }
    );
    assert.equal(plano.podeBaixar, true);
    assert.equal(plano.temEstoqueBaixo, true);
    assert.ok(plano.avisosEstoqueBaixo.some((msg) => msg.includes('saldo 0')));

    const resultado = baixarEstoque(produtos, 'Mechas Iluminadas Stylo', {
      permitirEstoqueZero: true,
    });
    assert.equal(
      resultado.produtosAtualizados.find((p) => p.id === 'p-po')
        .quantidade_atual,
      0
    );
    assert.equal(
      resultado.produtosAtualizados.find((p) => p.id === 'p-oxi')
        .quantidade_atual,
      1
    );
  });
});
