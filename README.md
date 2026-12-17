# Studio Luz & Stylo - Gestão do Salão

> **"Realçando sua beleza com Stylo"** — *+20 anos realçando sua beleza*

Aplicação web progressiva (**React + Vite + Tailwind CSS + PWA + Supabase**) com identidade visual em **preto e dourado** para gestão do salão **Studio Luz & Stylo**.

## Estrutura de Pastas

- `public/icons/` — Ícones oficiais do PWA (`icon.png`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png`)
- `supabase/schema.sql` — Script SQL com as tabelas do banco de dados
- `src/components/` — Componentes reutilizáveis, cabeçalho, modais e cartões
- `src/constants/` — Identidade visual e regras de domínio do salão
- `src/hooks/` — Hooks customizados (CRUD, conectividade PWA, instalação PWA e configuração)
- `src/pages/` — Telas implementadas (`Dashboard`, `Estoque`, `Clientes`, `Agendamentos`, `Vendas`)
- `src/services/` — Cliente Supabase, modo demonstração e regras de baixa de estoque/vendas
- `src/utils/` — Formatadores e validadores de formulários
- `tests/` e `docs/relatorio-testes.md` — Testes unitários/integração e relatório de testes

## Banco de Dados (`supabase/schema.sql`)

Tabelas modeladas no schema PostgreSQL / Supabase:

- `clientes`
- `servicos`
- `produtos_estoque`
- `agendamentos`
- `vendas`

## Scripts Disponíveis

```bash
npm install
npm run dev      # Servidor local de desenvolvimento
npm test         # Testes unitários e de integração (node --test)
npm run lint     # Verificação ESLint
npm run build    # Build final de produção + PWA em dist/
npm run preview  # Pré-visualização local do build final
```

## Deploy no Vercel e Instalação PWA

1. Conecte o repositório GitHub no painel da Vercel (ou use a Vercel CLI). O arquivo `vercel.json` já define `framework: "vite"`, `buildCommand: "npm run build"`, `outputDirectory: "dist"`, fallback SPA e headers de cache para `/sw.js` e `/manifest.webmanifest`.
2. Configure no Vercel as variáveis de ambiente de produção:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
3. Após publicar em HTTPS, acesse pelo Chrome, Edge ou Android para instalar via botão **Instalar App** no cabeçalho (ou **Instalar no iPhone** via menu *Compartilhar &rarr; Adicionar à Tela de Início* no Safari iOS).
