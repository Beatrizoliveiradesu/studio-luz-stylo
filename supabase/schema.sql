-- =============================================================================
-- Studio Luz & Stylo - Gestão do Salão
-- Slogan: "Realçando sua beleza com Stylo" (+20 anos realçando sua beleza)
-- Schema inicial PostgreSQL / Supabase
-- Tabelas: clientes, servicos, produtos_estoque, agendamentos, vendas
-- =============================================================================

-- Função auxiliar para atualizar automaticamente a coluna updated_at
CREATE OR REPLACE FUNCTION public.atualizar_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- -----------------------------------------------------------------------------
-- 1. Tabela: clientes
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.clientes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome text NOT NULL,
  telefone text,
  email text,
  data_nascimento date,
  ultima_visita date,
  historico text,
  observacoes text,
  ativo boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.clientes ADD COLUMN IF NOT EXISTS ultima_visita date;
ALTER TABLE public.clientes ADD COLUMN IF NOT EXISTS historico text;

CREATE INDEX IF NOT EXISTS idx_clientes_nome ON public.clientes (nome);
CREATE INDEX IF NOT EXISTS idx_clientes_telefone ON public.clientes (telefone);

DROP TRIGGER IF EXISTS trg_clientes_updated_at ON public.clientes;
CREATE TRIGGER trg_clientes_updated_at
  BEFORE UPDATE ON public.clientes
  FOR EACH ROW
  EXECUTE FUNCTION public.atualizar_updated_at();

-- -----------------------------------------------------------------------------
-- 2. Tabela: servicos
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.servicos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome text NOT NULL,
  categoria text,
  descricao text,
  duracao_minutos integer NOT NULL DEFAULT 30 CHECK (duracao_minutos > 0),
  preco numeric(10, 2) NOT NULL DEFAULT 0 CHECK (preco >= 0),
  ativo boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_servicos_nome ON public.servicos (nome);
CREATE INDEX IF NOT EXISTS idx_servicos_categoria ON public.servicos (categoria);

DROP TRIGGER IF EXISTS trg_servicos_updated_at ON public.servicos;
CREATE TRIGGER trg_servicos_updated_at
  BEFORE UPDATE ON public.servicos
  FOR EACH ROW
  EXECUTE FUNCTION public.atualizar_updated_at();

-- -----------------------------------------------------------------------------
-- 3. Tabela: produtos_estoque
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.produtos_estoque (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome text NOT NULL,
  sku text UNIQUE,
  categoria text,
  marca text,
  unidade text NOT NULL DEFAULT 'un',
  quantidade_atual integer NOT NULL DEFAULT 0 CHECK (quantidade_atual >= 0),
  estoque_minimo integer NOT NULL DEFAULT 0 CHECK (estoque_minimo >= 0),
  preco_custo numeric(10, 2) NOT NULL DEFAULT 0 CHECK (preco_custo >= 0),
  preco_venda numeric(10, 2) NOT NULL DEFAULT 0 CHECK (preco_venda >= 0),
  ativo boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_produtos_estoque_nome ON public.produtos_estoque (nome);
CREATE INDEX IF NOT EXISTS idx_produtos_estoque_categoria ON public.produtos_estoque (categoria);

DROP TRIGGER IF EXISTS trg_produtos_estoque_updated_at ON public.produtos_estoque;
CREATE TRIGGER trg_produtos_estoque_updated_at
  BEFORE UPDATE ON public.produtos_estoque
  FOR EACH ROW
  EXECUTE FUNCTION public.atualizar_updated_at();

-- -----------------------------------------------------------------------------
-- 4. Tabela: agendamentos
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.agendamentos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cliente_id uuid NOT NULL REFERENCES public.clientes(id) ON DELETE RESTRICT,
  servico_id uuid NOT NULL REFERENCES public.servicos(id) ON DELETE RESTRICT,
  profissional text,
  data_hora timestamptz NOT NULL,
  duracao_minutos integer NOT NULL CHECK (duracao_minutos > 0),
  valor_previsto numeric(10, 2) NOT NULL DEFAULT 0 CHECK (valor_previsto >= 0),
  status text NOT NULL DEFAULT 'agendado'
    CHECK (status IN ('agendado', 'confirmado', 'em_atendimento', 'concluido', 'cancelado', 'nao_compareceu')),
  observacoes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_agendamentos_data_hora ON public.agendamentos (data_hora);
CREATE INDEX IF NOT EXISTS idx_agendamentos_cliente_id ON public.agendamentos (cliente_id);
CREATE INDEX IF NOT EXISTS idx_agendamentos_servico_id ON public.agendamentos (servico_id);
CREATE INDEX IF NOT EXISTS idx_agendamentos_status ON public.agendamentos (status);

DROP TRIGGER IF EXISTS trg_agendamentos_updated_at ON public.agendamentos;
CREATE TRIGGER trg_agendamentos_updated_at
  BEFORE UPDATE ON public.agendamentos
  FOR EACH ROW
  EXECUTE FUNCTION public.atualizar_updated_at();

-- -----------------------------------------------------------------------------
-- 5. Tabela: vendas
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.vendas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cliente_id uuid REFERENCES public.clientes(id) ON DELETE SET NULL,
  agendamento_id uuid REFERENCES public.agendamentos(id) ON DELETE SET NULL,
  servico_id uuid REFERENCES public.servicos(id) ON DELETE SET NULL,
  produto_id uuid REFERENCES public.produtos_estoque(id) ON DELETE SET NULL,
  tipo_item text NOT NULL DEFAULT 'servico'
    CHECK (tipo_item IN ('servico', 'produto', 'combo')),
  descricao text NOT NULL,
  quantidade integer NOT NULL DEFAULT 1 CHECK (quantidade > 0),
  valor_unitario numeric(10, 2) NOT NULL DEFAULT 0 CHECK (valor_unitario >= 0),
  desconto numeric(10, 2) NOT NULL DEFAULT 0 CHECK (desconto >= 0),
  valor_total numeric(10, 2) NOT NULL CHECK (valor_total >= 0),
  quem_atendeu text,
  valor_profissional numeric(10, 2) NOT NULL DEFAULT 0 CHECK (valor_profissional >= 0),
  valor_salao numeric(10, 2) NOT NULL DEFAULT 0 CHECK (valor_salao >= 0),
  forma_pagamento text NOT NULL DEFAULT 'pix'
    CHECK (forma_pagamento IN ('dinheiro', 'pix', 'cartao_credito', 'cartao_debito', 'outro')),
  status_pagamento text NOT NULL DEFAULT 'pago'
    CHECK (status_pagamento IN ('pendente', 'pago', 'cancelado')),
  data_venda timestamptz NOT NULL DEFAULT now(),
  observacoes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.vendas ADD COLUMN IF NOT EXISTS quem_atendeu text;
ALTER TABLE public.vendas ADD COLUMN IF NOT EXISTS valor_profissional numeric(10, 2) NOT NULL DEFAULT 0;
ALTER TABLE public.vendas ADD COLUMN IF NOT EXISTS valor_salao numeric(10, 2) NOT NULL DEFAULT 0;

CREATE INDEX IF NOT EXISTS idx_vendas_data_venda ON public.vendas (data_venda);
CREATE INDEX IF NOT EXISTS idx_vendas_cliente_id ON public.vendas (cliente_id);
CREATE INDEX IF NOT EXISTS idx_vendas_agendamento_id ON public.vendas (agendamento_id);
CREATE INDEX IF NOT EXISTS idx_vendas_status_pagamento ON public.vendas (status_pagamento);

DROP TRIGGER IF EXISTS trg_vendas_updated_at ON public.vendas;
CREATE TRIGGER trg_vendas_updated_at
  BEFORE UPDATE ON public.vendas
  FOR EACH ROW
  EXECUTE FUNCTION public.atualizar_updated_at();

-- -----------------------------------------------------------------------------
-- Row Level Security (RLS)
-- Habilitado por padrão para segurança no Supabase; ajuste as políticas conforme
-- o modelo de autenticação escolhido para o salão.
-- -----------------------------------------------------------------------------
ALTER TABLE public.clientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.servicos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.produtos_estoque ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agendamentos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vendas ENABLE ROW LEVEL SECURITY;

-- Exemplo de políticas para usuários autenticados:
CREATE POLICY "Acesso autenticado em clientes"
  ON public.clientes FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Acesso autenticado em servicos"
  ON public.servicos FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Acesso autenticado em produtos_estoque"
  ON public.produtos_estoque FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Acesso autenticado em agendamentos"
  ON public.agendamentos FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Acesso autenticado em vendas"
  ON public.vendas FOR ALL TO authenticated USING (true) WITH CHECK (true);
