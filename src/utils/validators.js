import {
  ATENDENTES_VENDA,
  CATEGORIAS_ESTOQUE,
  FORMAS_PAGAMENTO,
  STATUS_AGENDAMENTO,
} from '../constants/salon.js';
import { obterHojeInput } from './formatters.js';

const STATUS_VALIDOS = new Set(STATUS_AGENDAMENTO.map((s) => s.valor));
const PAGAMENTOS_VALIDOS = new Set(FORMAS_PAGAMENTO.map((p) => p.valor));
const ATENDENTES_VALIDOS = new Set(ATENDENTES_VENDA);
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Converte um valor de entrada para número válido ou NaN quando inválido.
 */
function converterNumero(valor) {
  if (valor === '' || valor === null || valor === undefined) return NaN;
  return Number(valor);
}

/**
 * Remove caracteres não numéricos de um telefone para validação.
 */
export function extrairDigitos(texto) {
  return String(texto || '').replace(/\D/g, '');
}

/**
 * Aplica máscara amigável de telefone brasileiro enquanto a usuária digita.
 */
export function aplicarMascaraTelefone(valor) {
  const digitos = extrairDigitos(valor).slice(0, 11);
  if (digitos.length <= 2) return digitos;
  if (digitos.length <= 6) {
    return `(${digitos.slice(0, 2)}) ${digitos.slice(2)}`;
  }
  if (digitos.length <= 10) {
    return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 6)}-${digitos.slice(6)}`;
  }
  return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 7)}-${digitos.slice(7)}`;
}

/**
 * Valida o formulário de cadastro/edição de produto no estoque.
 */
export function validarProdutoEstoque(form) {
  const erros = {};

  const nome = (form.nome || '').trim();
  if (!nome) {
    erros.nome = 'Informe o nome do produto.';
  } else if (nome.length < 2) {
    erros.nome = 'O nome do produto deve ter pelo menos 2 caracteres.';
  } else if (nome.length > 120) {
    erros.nome = 'O nome do produto deve ter no máximo 120 caracteres.';
  }

  if (!form.categoria || !CATEGORIAS_ESTOQUE.includes(form.categoria)) {
    erros.categoria = 'Selecione uma categoria válida.';
  }

  if (!(form.unidade || '').trim()) {
    erros.unidade = 'Selecione a unidade de medida.';
  }

  const sku = (form.sku || '').trim();
  if (sku && sku.length < 2) {
    erros.sku = 'O código/SKU deve ter pelo menos 2 caracteres.';
  }

  const quantidadeAtual = converterNumero(form.quantidade_atual);
  if (
    Number.isNaN(quantidadeAtual) ||
    !Number.isInteger(quantidadeAtual) ||
    quantidadeAtual < 0
  ) {
    erros.quantidade_atual =
      'Informe uma quantidade atual inteira igual ou maior que zero.';
  }

  const estoqueMinimo = converterNumero(form.estoque_minimo);
  if (
    Number.isNaN(estoqueMinimo) ||
    !Number.isInteger(estoqueMinimo) ||
    estoqueMinimo < 0
  ) {
    erros.estoque_minimo =
      'Informe um estoque mínimo inteiro igual ou maior que zero.';
  }

  const precoCusto =
    form.preco_custo === '' ? 0 : converterNumero(form.preco_custo);
  if (Number.isNaN(precoCusto) || precoCusto < 0) {
    erros.preco_custo = 'O preço de custo não pode ser negativo.';
  }

  const precoVenda =
    form.preco_venda === '' ? 0 : converterNumero(form.preco_venda);
  if (Number.isNaN(precoVenda) || precoVenda < 0) {
    erros.preco_venda = 'O preço de venda não pode ser negativo.';
  }

  return {
    valido: Object.keys(erros).length === 0,
    erros,
  };
}

/**
 * Valida o formulário de cadastro/edição de cliente.
 */
export function validarCliente(form) {
  const erros = {};

  const nome = (form.nome || '').trim();
  if (!nome) {
    erros.nome = 'Informe o nome completo da cliente.';
  } else if (nome.length < 3) {
    erros.nome = 'O nome da cliente deve ter pelo menos 3 caracteres.';
  } else if (nome.length > 120) {
    erros.nome = 'O nome da cliente deve ter no máximo 120 caracteres.';
  }

  const telefoneDigitos = extrairDigitos(form.telefone);
  if (telefoneDigitos.length === 0) {
    erros.telefone = 'Informe o telefone/WhatsApp da cliente.';
  } else if (telefoneDigitos.length < 10 || telefoneDigitos.length > 11) {
    erros.telefone = 'Informe um telefone válido com DDD (10 ou 11 dígitos).';
  }

  if (form.ultima_visita) {
    const hoje = obterHojeInput();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(form.ultima_visita)) {
      erros.ultima_visita = 'Informe uma data válida.';
    } else if (form.ultima_visita > hoje) {
      erros.ultima_visita =
        'A data da última visita não pode ser posterior a hoje.';
    }
  }

  const email = (form.email || '').trim();
  if (email && !EMAIL_REGEX.test(email)) {
    erros.email = 'Informe um e-mail válido (ex.: nome@dominio.com).';
  }

  return {
    valido: Object.keys(erros).length === 0,
    erros,
  };
}

/**
 * Valida o formulário de criação/edição de agendamento.
 */
export function validarAgendamento(form) {
  const erros = {};

  if (!form.cliente_id) {
    erros.cliente_id = 'Selecione uma cliente para o atendimento.';
  }

  if (!form.servico_id) {
    erros.servico_id = 'Selecione o serviço que será realizado.';
  }

  if (!form.data || !/^\d{4}-\d{2}-\d{2}$/.test(form.data)) {
    erros.data = 'Informe uma data válida para o agendamento.';
  }

  if (!form.horario || !/^\d{2}:\d{2}$/.test(form.horario)) {
    erros.horario = 'Informe um horário válido (HH:mm).';
  }

  const profissional = (form.profissional || '').trim();
  if (!profissional) {
    erros.profissional = 'Informe o nome da profissional responsável.';
  } else if (profissional.length < 2) {
    erros.profissional = 'O nome da profissional deve ter pelo menos 2 caracteres.';
  }

  if (!form.status || !STATUS_VALIDOS.has(form.status)) {
    erros.status = 'Selecione um status válido.';
  }

  const duracao = converterNumero(form.duracao_minutos);
  if (Number.isNaN(duracao) || duracao < 15 || duracao > 600) {
    erros.duracao_minutos = 'A duração deve estar entre 15 e 600 minutos.';
  }

  const valor = converterNumero(form.valor_previsto);
  if (Number.isNaN(valor) || valor < 0) {
    erros.valor_previsto = 'O valor previsto não pode ser negativo.';
  }

  return {
    valido: Object.keys(erros).length === 0,
    erros,
  };
}

/**
 * Valida o formulário de venda rápida de serviço.
 */
export function validarVendaServico(form) {
  const erros = {};

  if (!form.servico_id) {
    erros.servico_id = 'Selecione o serviço vendido.';
  }

  if (!form.quem_atendeu || !ATENDENTES_VALIDOS.has(form.quem_atendeu)) {
    erros.quem_atendeu = 'Selecione quem atendeu (Ana ou Keila).';
  }

  if (!form.forma_pagamento || !PAGAMENTOS_VALIDOS.has(form.forma_pagamento)) {
    erros.forma_pagamento = 'Selecione uma forma de pagamento válida.';
  }

  const valor = converterNumero(form.valor_unitario);
  if (Number.isNaN(valor) || valor <= 0) {
    erros.valor_unitario = 'Informe um valor maior que zero para a venda.';
  }

  const desconto =
    form.desconto === '' ? 0 : converterNumero(form.desconto);
  if (Number.isNaN(desconto) || desconto < 0) {
    erros.desconto = 'O desconto não pode ser negativo.';
  } else if (!Number.isNaN(valor) && desconto > valor) {
    erros.desconto = 'O desconto não pode ser maior que o valor do serviço.';
  }

  return {
    valido: Object.keys(erros).length === 0,
    erros,
  };
}
