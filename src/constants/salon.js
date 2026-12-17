/**
 * Constantes de domínio do Studio Luz & Stylo - Gestão do Salão.
 */

export const CATEGORIAS_ESTOQUE = Object.freeze([
  'Tinta',
  'Oxigenada',
  'Pó Descolorante',
  'Máscara Cronograma',
  'Botox Capilar',
  'Progressiva',
  'Fibra de Vidro',
  'Gel',
  'Esmalte',
  'Henna',
  'Outros',
]);

export const UNIDADES_ESTOQUE = Object.freeze([
  { valor: 'un', rotulo: 'Unidade (un)' },
  { valor: 'ml', rotulo: 'Mililitros (ml)' },
  { valor: 'g', rotulo: 'Gramas (g)' },
  { valor: 'kg', rotulo: 'Quilograma (kg)' },
  { valor: 'fr', rotulo: 'Frasco (fr)' },
  { valor: 'cx', rotulo: 'Caixa (cx)' },
  { valor: 'kit', rotulo: 'Kit' },
]);

export const STATUS_AGENDAMENTO = Object.freeze([
  {
    valor: 'agendado',
    rotulo: 'Agendado',
    classe: 'border-salon-border bg-salon-elevated text-salon-ivory',
  },
  {
    valor: 'confirmado',
    rotulo: 'Confirmado',
    classe: 'border-salon-gold/40 bg-salon-gold/15 text-salon-gold-light',
  },
  {
    valor: 'em_atendimento',
    rotulo: 'Em atendimento',
    classe: 'border-amber-400/40 bg-amber-400/15 text-amber-200',
  },
  {
    valor: 'concluido',
    rotulo: 'Concluído',
    classe: 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300',
  },
  {
    valor: 'cancelado',
    rotulo: 'Cancelado',
    classe: 'border-rose-500/35 bg-rose-500/15 text-rose-300',
  },
  {
    valor: 'nao_compareceu',
    rotulo: 'Não compareceu',
    classe: 'border-zinc-500/35 bg-zinc-500/15 text-zinc-300',
  },
]);

export const STATUS_AGENDAMENTO_MAP = Object.freeze(
  Object.fromEntries(STATUS_AGENDAMENTO.map((item) => [item.valor, item]))
);

export const FORMAS_PAGAMENTO = Object.freeze([
  { valor: 'pix', rotulo: 'PIX' },
  { valor: 'cartao_credito', rotulo: 'Cartão de Crédito' },
  { valor: 'cartao_debito', rotulo: 'Cartão de Débito' },
  { valor: 'dinheiro', rotulo: 'Dinheiro' },
  { valor: 'outro', rotulo: 'Outro' },
]);

export const ATENDENTES_VENDA = Object.freeze(['Ana', 'Keila']);

export const PERCENTUAL_PROFISSIONAL = 0.7;
export const PERCENTUAL_SALAO = 0.3;

export const PROFISSIONAIS_SUGERIDOS = Object.freeze([
  'Ana',
  'Keila',
  'Beatriz Oliveira',
  'Marina Souza',
]);

export const SERVICOS_INICIAIS_PADRAO = Object.freeze([
  {
    nome: 'Corte Feminino & Escova',
    categoria: 'Cabelo',
    duracao_minutos: 60,
    preco: 150,
  },
  {
    nome: 'Coloração / Tinta Completa',
    categoria: 'Coloração',
    duracao_minutos: 90,
    preco: 220,
  },
  {
    nome: 'Mechas Iluminadas Stylo',
    categoria: 'Coloração',
    duracao_minutos: 180,
    preco: 520,
  },
  {
    nome: 'Botox Capilar',
    categoria: 'Tratamento',
    duracao_minutos: 90,
    preco: 220,
  },
  {
    nome: 'Progressiva Orgânica',
    categoria: 'Tratamento',
    duracao_minutos: 120,
    preco: 280,
  },
  {
    nome: 'Cronograma Capilar Ouro',
    categoria: 'Tratamento',
    duracao_minutos: 60,
    preco: 160,
  },
  {
    nome: 'Alongamento Fibra de Vidro / Gel',
    categoria: 'Unhas',
    duracao_minutos: 120,
    preco: 190,
  },
  {
    nome: 'Manicure & Pedicure com Esmaltação',
    categoria: 'Unhas',
    duracao_minutos: 60,
    preco: 95,
  },
  {
    nome: 'Design de Sobrancelhas com Henna',
    categoria: 'Estética',
    duracao_minutos: 40,
    preco: 80,
  },
]);

/**
 * Regras de consumo automático de produtos por tipo de serviço.
 * Cada regra relaciona palavras-chave do serviço às categorias baixadas do estoque.
 */
export const REGRAS_CONSUMO_SERVICOS = Object.freeze([
  {
    palavrasChave: ['mechas', 'luzes', 'balayage', 'morena iluminada', 'descolor'],
    itens: [
      { categoria: 'Pó Descolorante', quantidade: 1 },
      { categoria: 'Oxigenada', quantidade: 1 },
    ],
  },
  {
    palavrasChave: ['coloracao', 'tinta', 'tintura', 'retoque de raiz'],
    itens: [
      { categoria: 'Tinta', quantidade: 1 },
      { categoria: 'Oxigenada', quantidade: 1 },
    ],
  },
  {
    palavrasChave: ['progressiva', 'alisamento', 'selagem'],
    itens: [{ categoria: 'Progressiva', quantidade: 1 }],
  },
  {
    palavrasChave: ['botox'],
    itens: [{ categoria: 'Botox Capilar', quantidade: 1 }],
  },
  {
    palavrasChave: [
      'cronograma',
      'hidratacao',
      'nutricao',
      'reconstrucao',
      'mascara',
    ],
    itens: [{ categoria: 'Máscara Cronograma', quantidade: 1 }],
  },
  {
    palavrasChave: ['fibra de vidro', 'fibra'],
    itens: [
      { categoria: 'Fibra de Vidro', quantidade: 1 },
      { categoria: 'Gel', quantidade: 1 },
    ],
  },
  {
    palavrasChave: ['banho de gel', 'unha em gel', 'gel'],
    itens: [{ categoria: 'Gel', quantidade: 1 }],
  },
  {
    palavrasChave: ['manicure', 'pedicure', 'esmaltacao', 'esmalte'],
    itens: [{ categoria: 'Esmalte', quantidade: 1 }],
  },
  {
    palavrasChave: ['henna', 'sobrancelha'],
    itens: [{ categoria: 'Henna', quantidade: 1 }],
  },
]);
