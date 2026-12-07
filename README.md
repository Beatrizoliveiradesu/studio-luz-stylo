# Studio Luz & Stylo - Gestão do Salão

> **"Realçando sua beleza com Stylo"** — *+20 anos realçando sua beleza*

Aplicação web progressiva (**React + Vite + Tailwind CSS + PWA + Supabase**) estruturada com identidade visual em **preto e dourado** para gestão do salão **Studio Luz & Stylo**.

## Estrutura de Pastas

- `public/icons/` — Ícones do PWA (`icon.svg`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png`)
- `supabase/schema.sql` — Script SQL com as tabelas do banco de dados
- `src/components/` — Componentes reutilizáveis e shell inicial da marca
- `src/constants/` — Identidade visual e constantes da marca
- `src/hooks/` — Hooks customizados (conectividade PWA e estado de configuração)
- `src/pages/` — Registro base das páginas (telas serão implementadas nas próximas etapas)
- `src/services/` — Cliente Supabase e repositórios das tabelas

## Banco de Dados (`supabase/schema.sql`)

Tabelas modeladas no schema PostgreSQL / Supabase:

- `clientes`
- `servicos`
- `produtos_estoque`
- `agendamentos`
- `vendas`

## Configuração Local

1. Copie `.env.example` para `.env` e informe suas credenciais do Supabase (`VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`).
2. Execute `supabase/schema.sql` no SQL Editor do projeto Supabase.
3. Instale as dependências e inicie o servidor:

```bash
npm install
npm run dev
```
