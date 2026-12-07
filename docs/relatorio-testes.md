# Relatório de Testes Unitários — Studio Luz & Stylo

**Projeto:** Studio Luz & Stylo - Gestão do Salão  
**Executor:** `node --test "tests/*.test.js"` (`npm test`)

---

## 1. Escopo Testado

- `calcularTotalVenda` — [src/services/vendasCalculos.js](../src/services/vendasCalculos.js)
- `verificarEstoqueBaixo` e `estaComEstoqueBaixo` — [src/services/estoqueConsumoService.js](../src/services/estoqueConsumoService.js)
- `baixarEstoque` — [src/services/estoqueConsumoService.js](../src/services/estoqueConsumoService.js)
- Integração com `agendamentosService` e `vendasService` — [src/services/database.js](../src/services/database.js)

---

## 2. Erros Encontrados e Correções Aplicadas

| Área | Erro identificado | Correção aplicada |
| --- | --- | --- |
| **Cálculo de venda** (`vendasService.registrarVendaServico`) | A quantidade ficava fixa em `1` e o desconto era limitado ao valor unitário sem considerar `valor_unitario * quantidade`, além de cálculos diretos sem arredondamento de centavos (`19.9 * 3 - 0.1 = 59.60000000000001`). | Criada a função dedicada `calcularTotalVenda` com validação de quantidade/preço/desconto, suporte a itens e argumentos posicionais, e arredondamento exato para 2 casas decimais. |
| **Detecção de estoque baixo** (`dashboardService.js` e `Estoque.jsx`) | Produtos com `estoque_minimo` indefinido geravam comparação com `NaN`, e não havia ordenação garantida priorizando itens esgotados (`0`) nem função centralizada reutilizável. | Criadas `verificarEstoqueBaixo` e `estaComEstoqueBaixo`, normalizando valores ausentes, filtrando produtos inativos (`ativo === false`) e ordenando esgotados e maiores déficits primeiro. |
| **Seleção de produto na baixa** (`selecionarProdutoPorCategoria`) | Itens de outra categoria com o termo no nome (ex.: *"Shampoo Pós-Progressiva"* na categoria `Outros`) podiam ser selecionados antes do produto real da categoria `Progressiva` caso tivessem saldo maior. | Ajustada a seleção em duas camadas: correspondência exata por `categoria` tem prioridade absoluta; busca por nome ocorre apenas como fallback. |
| **Baixa de estoque com objetos sem `id`** (`baixarEstoque`) | Mapeamento indexado apenas por `produto.id` colidia quando entradas de teste ou rascunhos não definiam `id`. | Refatorada `baixarEstoque` para trabalhar de forma pura e imutável sobre cópia da lista, mantendo integridade atômica em baixas múltiplas (ex.: Mechas). |
| **Troca de serviço em agendamento** (`agendamentosService.atualizar`) | O estorno do serviço anterior ocorria no banco antes de validar se o novo serviço possuía saldo suficiente no estoque. | Validada a nova baixa em simulação com o estorno aplicado antes de gravar alterações no banco, com rollback em caso de erro. |

---

## 3. Resumo dos Casos de Teste

- **Suíte `calcularTotalVenda`** ([tests/vendasCalculos.test.js](../tests/vendasCalculos.test.js)) — **10 testes**
  - Cálculo com objeto camelCase e `valor_unitario` snake_case
  - Cálculo com lista de `itens` e desconto global
  - Suporte a parâmetros posicionais
  - Arredondamento exato de centavos
  - Desconto total igual ao subtotal (`total = 0`)
  - Validações de erro: valor unitário negativo/`NaN`, quantidade zero/negativa/decimal, desconto negativo ou maior que o subtotal, lista de itens vazia
- **Suíte `verificarEstoqueBaixo` e `estaComEstoqueBaixo`** ([tests/estoque.test.js](../tests/estoque.test.js)) — **4 testes**
  - Filtro de itens abaixo/no limite e exclusão de itens inativos
  - Priorização de itens esgotados (`0`) na ordenação
  - Normalização de `estoque_minimo` indefinido sem `NaN`
  - Erro para parâmetro não-array
- **Suíte `baixarEstoque`** ([tests/estoque.test.js](../tests/estoque.test.js)) — **6 testes**
  - Baixa dupla para `Mechas` (`Pó Descolorante` + `Oxigenada`)
  - Baixa para `Progressiva` (`Progressiva`)
  - Prioridade de categoria exata sobre nome parecido
  - Baixa explícita por `produtoId` ou `categoria` (inclusive em itens sem `id`)
  - Atomicidade sem baixa parcial quando falta saldo em um dos itens
  - Erros para quantidade inválida, item inativo ou categoria ausente
- **Suíte `Integração entre agendamentos, vendas e baixa automática`** ([tests/integracaoServicos.test.js](../tests/integracaoServicos.test.js)) — **2 testes**
  - Troca de `Mechas` para `Progressiva` com estorno/baixa e devolução ao excluir
  - Registro de venda com `quantidade > 1` e `desconto` usando `calcularTotalVenda`

**Total: 22 testes executados em 4 suítes — 22 aprovados, 0 falhas.**
