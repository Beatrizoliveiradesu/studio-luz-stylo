import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  calcularRepasseVenda,
  calcularTotalVenda,
} from '../src/services/vendasCalculos.js';

describe('calcularTotalVenda', () => {
  /** Testa o cálculo padrão com valor unitário, quantidade e desconto. */
  it('calcula corretamente o total com valor unitário, quantidade e desconto', () => {
    const total = calcularTotalVenda({
      valorUnitario: 180,
      quantidade: 2,
      desconto: 40,
    });
    assert.equal(total, 320);
  });

  /** Testa a compatibilidade com a nomenclatura snake_case do banco Supabase. */
  it('aceita valor_unitario no padrão snake_case do schema', () => {
    const total = calcularTotalVenda({
      valor_unitario: 250,
      quantidade: 1,
      desconto: 25,
    });
    assert.equal(total, 225);
  });

  /** Testa o cálculo consolidado quando múltiplos itens são informados. */
  it('calcula corretamente o total de uma venda com múltiplos itens', () => {
    const total = calcularTotalVenda({
      itens: [
        { valorUnitario: 520, quantidade: 1 },
        { valor_unitario: 95, quantidade: 2 },
      ],
      desconto: 60,
    });
    assert.equal(total, 650);
  });

  /** Testa o suporte à chamada com parâmetros posicionais. */
  it('aceita argumentos posicionais (valorUnitario, desconto, quantidade)', () => {
    const total = calcularTotalVenda(150, 30, 2);
    assert.equal(total, 270);
  });

  /** Garante arredondamento exato de centavos evitando erros de ponto flutuante. */
  it('evita imprecisão de ponto flutuante ao calcular centavos', () => {
    assert.equal(
      calcularTotalVenda({ valorUnitario: 19.9, quantidade: 3, desconto: 0.1 }),
      59.6
    );
    assert.equal(
      calcularTotalVenda({ valorUnitario: 100.1, quantidade: 1, desconto: 0.2 }),
      99.9
    );
  });

  /** Permite desconto igual ao subtotal resultando em venda zerada. */
  it('retorna zero quando o desconto for igual ao subtotal', () => {
    const total = calcularTotalVenda({
      valorUnitario: 120,
      quantidade: 1,
      desconto: 120,
    });
    assert.equal(total, 0);
  });

  /** Rejeita valores negativos ou não numéricos no preço unitário. */
  it('lança erro quando o valor unitário é negativo ou inválido', () => {
    assert.throws(
      () => calcularTotalVenda({ valorUnitario: -10, quantidade: 1 }),
      /Valor unitário inválido/
    );
    assert.throws(
      () => calcularTotalVenda({ valorUnitario: 'abc', quantidade: 1 }),
      /Valor unitário inválido/
    );
  });

  /** Rejeita quantidades nulas, negativas ou fracionárias. */
  it('lança erro quando a quantidade é zero, negativa ou decimal', () => {
    assert.throws(
      () => calcularTotalVenda({ valorUnitario: 100, quantidade: 0 }),
      /Quantidade inválida/
    );
    assert.throws(
      () => calcularTotalVenda({ valorUnitario: 100, quantidade: -2 }),
      /Quantidade inválida/
    );
    assert.throws(
      () => calcularTotalVenda({ valorUnitario: 100, quantidade: 1.5 }),
      /Quantidade inválida/
    );
  });

  /** Rejeita desconto negativo ou superior ao subtotal da venda. */
  it('lança erro quando o desconto é negativo ou maior que o subtotal', () => {
    assert.throws(
      () =>
        calcularTotalVenda({ valorUnitario: 100, quantidade: 1, desconto: -5 }),
      /desconto da venda não pode ser negativo/i
    );
    assert.throws(
      () =>
        calcularTotalVenda({ valorUnitario: 100, quantidade: 1, desconto: 120 }),
      /maior que o subtotal/i
    );
  });

  /** Rejeita lista de itens vazia ao usar o formato de carrinho. */
  it('lança erro quando a lista de itens está vazia', () => {
    assert.throws(
      () => calcularTotalVenda({ itens: [], desconto: 0 }),
      /ao menos um item/i
    );
  });
});

describe('calcularRepasseVenda', () => {
  /** Calcula 70% profissional e 30% salão exatamente em valores inteiros e decimais. */
  it('calcula automaticamente 70% para profissional e 30% para o salão', () => {
    assert.deepEqual(calcularRepasseVenda(520), {
      valor_profissional: 364,
      valor_salao: 156,
    });
    assert.deepEqual(calcularRepasseVenda(185), {
      valor_profissional: 129.5,
      valor_salao: 55.5,
    });
  });

  /** Garante que a soma dos repasses feche exatamente com o valor total da venda. */
  it('preserva soma exata de centavos entre profissional e salão', () => {
    const repasse = calcularRepasseVenda(100.05);
    assert.equal(
      Number((repasse.valor_profissional + repasse.valor_salao).toFixed(2)),
      100.05
    );
  });

  /** Rejeita valores totais negativos ou inválidos. */
  it('lança erro quando o valor total é negativo ou inválido', () => {
    assert.throws(() => calcularRepasseVenda(-10), /Valor total inválido/i);
    assert.throws(() => calcularRepasseVenda('abc'), /Valor total inválido/i);
  });
});
