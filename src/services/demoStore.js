import { SERVICOS_INICIAIS_PADRAO } from '../constants/salon.js';

const STORAGE_KEY = 'studio_luz_stylo_demo_v3';

/**
 * Gera uma data/hora ISO para o dia atual na hora e minuto informados.
 */
function criarHorarioHojeIso(hora, minuto) {
  const data = new Date();
  data.setHours(hora, minuto, 0, 0);
  return data.toISOString();
}

/**
 * Retorna uma data YYYY-MM-DD relativa ao dia de hoje.
 */
function criarDataRelativa(diasAtras) {
  const data = new Date();
  data.setDate(data.getDate() - diasAtras);
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

/**
 * Gera um identificador único para registros criados no Modo Demonstração.
 */
function gerarId(prefixo) {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefixo}-${crypto.randomUUID()}`;
  }
  return `${prefixo}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Constrói o conjunto inicial de dados de demonstração do salão.
 */
function criarEstadoInicial() {
  const agora = new Date().toISOString();

  const clientes = [
    {
      id: 'cli-1',
      nome: 'Camila Andrade',
      telefone: '(11) 99812-3456',
      ultima_visita: criarDataRelativa(2),
      historico: 'Cronograma capilar quinzenal + tonalizante 8.3 com oxigenada 20 vol.',
      ativo: true,
      created_at: agora,
      updated_at: agora,
    },
    {
      id: 'cli-2',
      nome: 'Juliana Ferreira',
      telefone: '(11) 99455-7821',
      ultima_visita: criarDataRelativa(7),
      historico: 'Mechas iluminadas douradas; prefere reconstrução com máscara ouro.',
      ativo: true,
      created_at: agora,
      updated_at: agora,
    },
    {
      id: 'cli-3',
      nome: 'Patrícia Lima',
      telefone: '(11) 98744-1109',
      ultima_visita: criarDataRelativa(14),
      historico: 'Alongamento fibra de vidro com gel nude e esmaltação em gel.',
      ativo: true,
      created_at: agora,
      updated_at: agora,
    },
    {
      id: 'cli-4',
      nome: 'Fernanda Costa',
      telefone: '(11) 99103-6542',
      ultima_visita: criarDataRelativa(21),
      historico: 'Botox capilar trimestral; cabelo fino, evitar excesso de calor.',
      ativo: true,
      created_at: agora,
      updated_at: agora,
    },
    {
      id: 'cli-5',
      nome: 'Larissa Rocha',
      telefone: '(11) 98230-4498',
      ultima_visita: criarDataRelativa(35),
      historico: 'Design de sobrancelhas com henna castanho médio a cada 20 dias.',
      ativo: true,
      created_at: agora,
      updated_at: agora,
    },
  ];

  const servicos = SERVICOS_INICIAIS_PADRAO.map((servico, idx) => ({
    id: `srv-${idx + 1}`,
    ...servico,
    ativo: true,
    created_at: agora,
    updated_at: agora,
  }));

  const produtos_estoque = [
    {
      id: 'prod-1',
      nome: 'Tinta Louro Dourado 8.3',
      categoria: 'Tinta',
      marca: 'Luz Color',
      sku: 'TNT-830',
      unidade: 'un',
      quantidade_atual: 6,
      estoque_minimo: 4,
      preco_custo: 24,
      preco_venda: 0,
      ativo: true,
      created_at: agora,
      updated_at: agora,
    },
    {
      id: 'prod-2',
      nome: 'Oxigenada Cremosa 30 Vol 900ml',
      categoria: 'Oxigenada',
      marca: 'Luz Pro',
      sku: 'OXI-30V',
      unidade: 'fr',
      quantidade_atual: 2,
      estoque_minimo: 5,
      preco_custo: 32,
      preco_venda: 0,
      ativo: true,
      created_at: agora,
      updated_at: agora,
    },
    {
      id: 'prod-3',
      nome: 'Pó Descolorante Platinum 500g',
      categoria: 'Pó Descolorante',
      marca: 'Luz Pro',
      sku: 'POD-500',
      unidade: 'un',
      quantidade_atual: 2,
      estoque_minimo: 3,
      preco_custo: 78,
      preco_venda: 0,
      ativo: true,
      created_at: agora,
      updated_at: agora,
    },
    {
      id: 'prod-4',
      nome: 'Máscara Cronograma Nutrição Ouro 1kg',
      categoria: 'Máscara Cronograma',
      marca: 'Stylo Care',
      sku: 'MSC-1000',
      unidade: 'un',
      quantidade_atual: 1,
      estoque_minimo: 4,
      preco_custo: 95,
      preco_venda: 185,
      ativo: true,
      created_at: agora,
      updated_at: agora,
    },
    {
      id: 'prod-5',
      nome: 'Botox Capilar Reconstrução Intensa 1kg',
      categoria: 'Botox Capilar',
      marca: 'Stylo Care',
      sku: 'BTX-1000',
      unidade: 'un',
      quantidade_atual: 4,
      estoque_minimo: 2,
      preco_custo: 110,
      preco_venda: 0,
      ativo: true,
      created_at: agora,
      updated_at: agora,
    },
    {
      id: 'prod-6',
      nome: 'Progressiva Orgânica Gold 1L',
      categoria: 'Progressiva',
      marca: 'Stylo Lis',
      sku: 'PRG-1000',
      unidade: 'fr',
      quantidade_atual: 3,
      estoque_minimo: 2,
      preco_custo: 145,
      preco_venda: 0,
      ativo: true,
      created_at: agora,
      updated_at: agora,
    },
    {
      id: 'prod-7',
      nome: 'Fibra de Vidro Fio a Fio Rolo 2m',
      categoria: 'Fibra de Vidro',
      marca: 'Nails Luxury',
      sku: 'FBV-002',
      unidade: 'un',
      quantidade_atual: 5,
      estoque_minimo: 2,
      preco_custo: 28,
      preco_venda: 0,
      ativo: true,
      created_at: agora,
      updated_at: agora,
    },
    {
      id: 'prod-8',
      nome: 'Gel Construtor Nude Hard 24g',
      categoria: 'Gel',
      marca: 'Nails Luxury',
      sku: 'GEL-024',
      unidade: 'un',
      quantidade_atual: 0,
      estoque_minimo: 3,
      preco_custo: 46,
      preco_venda: 0,
      ativo: true,
      created_at: agora,
      updated_at: agora,
    },
    {
      id: 'prod-9',
      nome: 'Esmalte Preto Ônix Gel 10ml',
      categoria: 'Esmalte',
      marca: 'Stylo Nails',
      sku: 'ESM-010',
      unidade: 'fr',
      quantidade_atual: 8,
      estoque_minimo: 4,
      preco_custo: 14,
      preco_venda: 29,
      ativo: true,
      created_at: agora,
      updated_at: agora,
    },
    {
      id: 'prod-10',
      nome: 'Henna Castanho Médio 2,5g',
      categoria: 'Henna',
      marca: 'Brow Stylo',
      sku: 'HEN-002',
      unidade: 'cx',
      quantidade_atual: 3,
      estoque_minimo: 3,
      preco_custo: 35,
      preco_venda: 0,
      ativo: true,
      created_at: agora,
      updated_at: agora,
    },
  ];

  const agendamentos = [
    {
      id: 'ag-1',
      cliente_id: 'cli-1',
      servico_id: 'srv-6',
      profissional: 'Beatriz Oliveira',
      data_hora: criarHorarioHojeIso(9, 0),
      duracao_minutos: 60,
      valor_previsto: 160,
      status: 'concluido',
      observacoes: 'Cronograma fase nutrição.',
      created_at: agora,
      updated_at: agora,
    },
    {
      id: 'ag-2',
      cliente_id: 'cli-2',
      servico_id: 'srv-3',
      profissional: 'Beatriz Oliveira',
      data_hora: criarHorarioHojeIso(11, 0),
      duracao_minutos: 180,
      valor_previsto: 520,
      status: 'concluido',
      observacoes: 'Mechas douradas com proteção.',
      created_at: agora,
      updated_at: agora,
    },
    {
      id: 'ag-3',
      cliente_id: 'cli-3',
      servico_id: 'srv-7',
      profissional: 'Marina Souza',
      data_hora: criarHorarioHojeIso(14, 30),
      duracao_minutos: 120,
      valor_previsto: 190,
      status: 'em_atendimento',
      observacoes: 'Manutenção fibra de vidro.',
      created_at: agora,
      updated_at: agora,
    },
    {
      id: 'ag-4',
      cliente_id: 'cli-4',
      servico_id: 'srv-1',
      profissional: 'Beatriz Oliveira',
      data_hora: criarHorarioHojeIso(16, 0),
      duracao_minutos: 60,
      valor_previsto: 150,
      status: 'confirmado',
      observacoes: '',
      created_at: agora,
      updated_at: agora,
    },
    {
      id: 'ag-5',
      cliente_id: 'cli-5',
      servico_id: 'srv-9',
      profissional: 'Marina Souza',
      data_hora: criarHorarioHojeIso(17, 30),
      duracao_minutos: 40,
      valor_previsto: 80,
      status: 'agendado',
      observacoes: 'Henna castanho médio.',
      created_at: agora,
      updated_at: agora,
    },
  ];

  const vendas = [
    {
      id: 'vnd-1',
      cliente_id: 'cli-1',
      agendamento_id: 'ag-1',
      servico_id: 'srv-6',
      tipo_item: 'servico',
      descricao: 'Cronograma Capilar Ouro',
      quantidade: 1,
      valor_unitario: 160,
      desconto: 0,
      valor_total: 160,
      quem_atendeu: 'Ana',
      valor_profissional: 112,
      valor_salao: 48,
      forma_pagamento: 'pix',
      status_pagamento: 'pago',
      data_venda: criarHorarioHojeIso(10, 15),
    },
    {
      id: 'vnd-2',
      cliente_id: 'cli-2',
      agendamento_id: 'ag-2',
      servico_id: 'srv-3',
      tipo_item: 'servico',
      descricao: 'Mechas Iluminadas Stylo',
      quantidade: 1,
      valor_unitario: 520,
      desconto: 0,
      valor_total: 520,
      quem_atendeu: 'Keila',
      valor_profissional: 364,
      valor_salao: 156,
      forma_pagamento: 'cartao_credito',
      status_pagamento: 'pago',
      data_venda: criarHorarioHojeIso(14, 0),
    },
    {
      id: 'vnd-3',
      cliente_id: 'cli-2',
      produto_id: 'prod-4',
      tipo_item: 'produto',
      descricao: 'Máscara Cronograma Nutrição Ouro 1kg',
      quantidade: 1,
      valor_unitario: 185,
      desconto: 0,
      valor_total: 185,
      quem_atendeu: 'Ana',
      valor_profissional: 129.5,
      valor_salao: 55.5,
      forma_pagamento: 'pix',
      status_pagamento: 'pago',
      data_venda: criarHorarioHojeIso(14, 5),
    },
  ];

  return { clientes, servicos, produtos_estoque, agendamentos, vendas };
}

let memoriaFallback = null;

/**
 * Lê o estado persistido no localStorage ou cria o seed inicial de demonstração.
 */
function carregarEstado() {
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      const bruto = window.localStorage.getItem(STORAGE_KEY);
      if (bruto) {
        return JSON.parse(bruto);
      }
      const inicial = criarEstadoInicial();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(inicial));
      return inicial;
    } catch {
      // Fallback para armazenamento em memória caso localStorage esteja bloqueado
    }
  }

  if (!memoriaFallback) {
    memoriaFallback = criarEstadoInicial();
  }
  return memoriaFallback;
}

/**
 * Grava o estado atual do Modo Demonstração no localStorage e em memória.
 */
function salvarEstado(estado) {
  memoriaFallback = estado;
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(estado));
    } catch {
      // Ignora erro de quota
    }
  }
}

/**
 * Anexa os objetos relacionados de cliente e serviço em um agendamento.
 */
function hidratarAgendamento(estado, agendamento) {
  const cliente = estado.clientes.find((c) => c.id === agendamento.cliente_id);
  const servico = estado.servicos.find((s) => s.id === agendamento.servico_id);
  return {
    ...agendamento,
    cliente: cliente
      ? { id: cliente.id, nome: cliente.nome, telefone: cliente.telefone }
      : null,
    servico: servico
      ? {
          id: servico.id,
          nome: servico.nome,
          categoria: servico.categoria,
          duracao_minutos: servico.duracao_minutos,
          preco: servico.preco,
        }
      : null,
  };
}

/**
 * Anexa os objetos relacionados de cliente e serviço em uma venda.
 */
function hidratarVenda(estado, venda) {
  const cliente = estado.clientes.find((c) => c.id === venda.cliente_id);
  const servico = estado.servicos.find((s) => s.id === venda.servico_id);
  return {
    ...venda,
    cliente: cliente
      ? { id: cliente.id, nome: cliente.nome, telefone: cliente.telefone }
      : null,
    servico: servico
      ? {
          id: servico.id,
          nome: servico.nome,
          categoria: servico.categoria,
        }
      : null,
  };
}

/**
 * Formata um registro conforme a tabela consultada (hidrata relações quando aplicável).
 */
function formatarRegistroSaida(estado, tabela, registro) {
  if (tabela === 'agendamentos') {
    return hidratarAgendamento(estado, registro);
  }
  if (tabela === 'vendas') {
    return hidratarVenda(estado, registro);
  }
  return registro;
}

export const demoStore = {
  /** Retorna todas as tabelas do armazenamento local já com relações hidratadas. */
  obterTudo() {
    const estado = carregarEstado();
    return {
      ...estado,
      agendamentos: estado.agendamentos.map((ag) =>
        hidratarAgendamento(estado, ag)
      ),
      vendas: estado.vendas.map((v) => hidratarVenda(estado, v)),
    };
  },

  /** Lista registros filtrados e ordenados de uma tabela no Modo Demonstração. */
  listarTabela(tabela, { ordem = 'created_at', ascending = true, filtros = {} } = {}) {
    const estado = carregarEstado();
    let registros = [...(estado[tabela] || [])];

    for (const [coluna, valor] of Object.entries(filtros)) {
      if (valor !== undefined && valor !== null && valor !== '') {
        registros = registros.filter((item) => item[coluna] === valor);
      }
    }

    registros.sort((a, b) => {
      const va = a?.[ordem] ?? '';
      const vb = b?.[ordem] ?? '';
      const comp = String(va).localeCompare(String(vb), 'pt-BR', {
        numeric: true,
      });
      return ascending ? comp : -comp;
    });

    if (tabela === 'agendamentos' || tabela === 'vendas') {
      return registros.map((item) =>
        formatarRegistroSaida(estado, tabela, item)
      );
    }
    return registros;
  },

  /** Busca um registro por ID dentro da tabela informada. */
  buscarPorId(tabela, id) {
    const estado = carregarEstado();
    const registro = (estado[tabela] || []).find((item) => item.id === id);
    if (!registro) {
      throw new Error('Registro não encontrado.');
    }
    return formatarRegistroSaida(estado, tabela, registro);
  },

  /** Insere um novo registro na tabela do Modo Demonstração. */
  criar(tabela, dados) {
    const estado = carregarEstado();
    const agora = new Date().toISOString();
    const novo = {
      id: gerarId(tabela.slice(0, 4)),
      ativo: true,
      ...dados,
      created_at: agora,
      updated_at: agora,
    };
    estado[tabela] = [...(estado[tabela] || []), novo];
    salvarEstado(estado);
    return formatarRegistroSaida(estado, tabela, novo);
  },

  /** Atualiza os dados de um registro existente no Modo Demonstração. */
  atualizar(tabela, id, alteracoes) {
    const estado = carregarEstado();
    const lista = estado[tabela] || [];
    const idx = lista.findIndex((item) => item.id === id);
    if (idx === -1) {
      throw new Error('Registro não encontrado para atualização.');
    }
    const atualizado = {
      ...lista[idx],
      ...alteracoes,
      updated_at: new Date().toISOString(),
    };
    estado[tabela] = lista.map((item, i) => (i === idx ? atualizado : item));
    salvarEstado(estado);
    return formatarRegistroSaida(estado, tabela, atualizado);
  },

  /** Remove um registro respeitando vínculos de clientes e serviços com agendamentos. */
  remover(tabela, id) {
    const estado = carregarEstado();
    if (
      tabela === 'clientes' &&
      estado.agendamentos.some((ag) => ag.cliente_id === id)
    ) {
      throw new Error(
        'Não é possível excluir esta cliente pois existem agendamentos vinculados a ela.'
      );
    }
    if (
      tabela === 'servicos' &&
      estado.agendamentos.some((ag) => ag.servico_id === id)
    ) {
      throw new Error(
        'Não é possível excluir este serviço pois existem agendamentos vinculados a ele.'
      );
    }
    estado[tabela] = (estado[tabela] || []).filter((item) => item.id !== id);
    salvarEstado(estado);
  },
};
