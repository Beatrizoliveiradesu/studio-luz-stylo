import { PERCENTUAL_PROFISSIONAL } from '../constants/salon.js';

/**
 * Arredonda um valor monetário para duas casas decimais evitando erros de ponto flutuante.
 */
function arredondarMoeda(valor) {
  return Math.round((valor + Number.EPSILON) * 100) / 100;
}

/**
 * Valida o valor unitário e a quantidade de um item da venda e retorna o subtotal bruto.
 */
function calcularSubtotalItem(valorBruto, quantidadeBruta) {
  const valorUnitario = Number(valorBruto);
  const quantidade = Number(quantidadeBruta);

  if (!Number.isFinite(valorUnitario) || valorUnitario < 0) {
    throw new Error('Valor unitário inválido para cálculo da venda.');
  }

  if (
    !Number.isFinite(quantidade) ||
    !Number.isInteger(quantidade) ||
    quantidade <= 0
  ) {
    throw new Error('Quantidade inválida para cálculo da venda.');
  }

  return valorUnitario * quantidade;
}

/**
 * Calcula o valor total líquido de uma venda considerando itens, quantidade e desconto.
 * Aceita um objeto ({ valorUnitario/valor_unitario, quantidade, desconto, itens })
 * ou argumentos posicionais (valorUnitario, desconto, quantidade).
 */
export function calcularTotalVenda(
  entrada,
  descontoPosicional = 0,
  quantidadePosicional = 1
) {
  let subtotalBruto = 0;
  let descontoBruto;

  if (entrada && typeof entrada === 'object' && !Array.isArray(entrada)) {
    descontoBruto = entrada.desconto ?? 0;

    if (Array.isArray(entrada.itens)) {
      if (entrada.itens.length === 0) {
        throw new Error(
          'Informe ao menos um item para calcular o total da venda.'
        );
      }

      for (const item of entrada.itens) {
        const valorItem =
          item?.valorUnitario ?? item?.valor_unitario ?? item?.preco ?? NaN;
        const qtdItem = item?.quantidade ?? 1;
        subtotalBruto += calcularSubtotalItem(valorItem, qtdItem);
      }
    } else {
      const valorUnitario =
        entrada.valorUnitario ?? entrada.valor_unitario ?? entrada.preco ?? NaN;
      const quantidade = entrada.quantidade ?? 1;
      subtotalBruto = calcularSubtotalItem(valorUnitario, quantidade);
    }
  } else {
    descontoBruto = descontoPosicional ?? 0;
    subtotalBruto = calcularSubtotalItem(entrada, quantidadePosicional);
  }

  const desconto = Number(descontoBruto);
  if (!Number.isFinite(desconto) || desconto < 0) {
    throw new Error('O desconto da venda não pode ser negativo.');
  }

  const subtotal = arredondarMoeda(subtotalBruto);
  const descontoArredondado = arredondarMoeda(desconto);

  if (descontoArredondado > subtotal) {
    throw new Error('O desconto não pode ser maior que o subtotal da venda.');
  }

  return arredondarMoeda(subtotal - descontoArredondado);
}

/**
 * Calcula a divisão automática da venda entre profissional (70%) e salão (30%).
 */
export function calcularRepasseVenda(
  valorTotal,
  percentualProfissional = PERCENTUAL_PROFISSIONAL
) {
  const total = Number(valorTotal);
  if (!Number.isFinite(total) || total < 0) {
    throw new Error('Valor total inválido para cálculo do repasse.');
  }

  const totalArredondado = arredondarMoeda(total);
  const valorProfissional = arredondarMoeda(
    totalArredondado * percentualProfissional
  );
  const valorSalao = arredondarMoeda(totalArredondado - valorProfissional);

  return {
    valor_profissional: valorProfissional,
    valor_salao: valorSalao,
  };
}
