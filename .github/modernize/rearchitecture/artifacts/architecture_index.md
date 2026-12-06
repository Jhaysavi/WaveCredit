# Architecture index

This index is not the full contract. Do not implement from this file alone; follow the artifact paths below.

## Global artifacts

- `unit_graph.yaml`: limites das unidades, rotas e referências compartilhadas.
- `shared_modules.yaml`: módulos comuns e a estratégia de preservação.
- `wire_contracts.yaml`: contratos de importação, exportação e hash.
- `cross_unit_state.yaml`: fluxos de estado entre páginas.
- `project-structure.md`, `tech-stack.md`, `data-model.md`: visões globais da estrutura, stack e modelo.

## Implementation Guide

Cada unidade deve ler `unit_graph.yaml`, `shared_modules.yaml`, `wire_contracts.yaml` e `cross_unit_state.yaml`, filtrando linhas pelo nome da unidade. As páginas também devem ler a fonte indicada em `source_anchors`. A evidência de conclusão deve registrar os artefatos lidos, os contratos preservados e a validação executada.

### `dashboard`

- trigger: `GET /`
- fonte: `src/app/page.tsx`
- preserva indicadores derivados, alertas e avanço da jornada.

### `account`

- trigger: `GET /conta`
- fonte: `src/app/conta/page.tsx`
- preserva isolamento de ambientes, edição de perfil e reset.

### `credit`

- trigger: `GET /credito`
- fonte: `src/app/credito/page.tsx`
- preserva fórmula Price, impacto no saldo e avisos educativos.

### `education`

- trigger: `GET /educacao`
- fonte: `src/app/educacao/page.tsx`
- preserva quiz efêmero e conclusão persistente de trilhas.

### `journey`

- trigger: `GET /jornada`
- fonte: `src/app/jornada/page.tsx`
- preserva cálculo de progresso e links das etapas.

### `transactions`

- trigger: `GET /movimentacoes`
- fonte: `src/app/movimentacoes/page.tsx`
- preserva busca, filtro, edição e exclusão de registros.

### `passport`

- trigger: `GET /passaporte`
- fonte: `src/app/passaporte/page.tsx`
- preserva payload canônico, SHA-256, exportação CSV e verificação.

### `financial-health`

- trigger: `GET /saude-financeira`
- fonte: `src/app/saude-financeira/page.tsx`
- preserva custos, limiar mínimo de três transações e projeção parametrizada.

### `sales-expenses`

- trigger: `GET /vendas-despesas`
- fonte: `src/app/vendas-despesas/page.tsx`
- preserva validação manual, classificação heurística, revisão e confirmação de CSV.
