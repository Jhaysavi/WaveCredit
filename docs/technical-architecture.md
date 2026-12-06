# WaveCredit — documentação técnica

## 1. Visão geral

### 1.1 Classificação

- **Tipo:** frontend web client-side com App Router do Next.js.
- **Runtime:** Node.js para desenvolvimento/build e navegador para interação e persistência.
- **Entrada principal:** `src/app/layout.tsx`.
- **Estado global:** `WaveCreditProvider` em `src/context/WaveCreditContext.tsx`.
- **Persistência:** `window.localStorage`, sem backend.
- **Contratos externos reais:** inexistentes no estado atual.

### 1.2 Princípios funcionais observados

1. Separação estrita entre ambiente demonstrativo e ambiente real.
2. Separação entre dados empresariais e pessoais/misturados.
3. Distinção visual e semântica entre dado informado, extraído e estimado.
4. Transparência: simulador e projeções são apresentados como educativos/estimados.
5. Geração local de hash SHA-256 para integridade do relatório.

## 2. Arquitetura em camadas

```text
App Router (src/app/**/page.tsx)
        |
Componentes de composição (AppShell, PageHeader, GuideAssistant)
        |
Estado de aplicação (WaveCreditContext)
        |
Domínio e utilidades (types, finance, crypto)
        |
Dados iniciais e catálogo demonstrativo (data/demoData.ts)
        |
Persistência local do navegador (localStorage)
```

As páginas são componentes client-side e consomem o mesmo contexto. Não existe camada de serviço HTTP ou repositório de dados. A lógica de negócio compartilhada é pequena e está concentrada em `finance.ts`, `crypto.ts` e no contexto.

## 3. Rotas e responsabilidades

| Rota | Responsabilidade | Estado principal |
|---|---|---|
| `/` | Dashboard com saldo, fluxo, alertas e progresso | transações, perfil, jornada |
| `/vendas-despesas` | Registro manual e importação CSV com revisão | transações, extratos |
| `/movimentacoes` | Consulta, busca, filtro e exclusão de lançamentos | transações |
| `/saude-financeira` | Custos, margem e projeção parametrizada | transações |
| `/credito` | Simulação Price e lista de oportunidades | transações, catálogo estático |
| `/passaporte` | Geração, exportação CSV e verificação de hash | transações, perfil, relatórios |
| `/jornada` | Checklist de preparação para crédito | etapas da jornada |
| `/educacao` | Trilhas, quiz e conclusão de conteúdo | trilhas concluídas |
| `/conta` | Perfil, troca de ambiente e reset | ambiente, perfil |

## 4. Estado e persistência

### 4.1 Estado global

`WaveCreditProvider` mantém estados independentes para demonstração e dados reais:

- `environment`: `demo` ou `real`.
- `demoProfile` / `realProfile`.
- `demoTransactions` / `realTransactions`.
- `statements`, `journeySteps`, `completedTracks` e `reports`.
- `lastUpdatedLabel`, usado apenas para feedback visual.

### 4.2 Chaves de armazenamento

Todas as chaves recebem o prefixo `wavecredit_v1_`:

| Chave lógica | Conteúdo |
|---|---|
| `env` | ambiente selecionado |
| `demo_prof`, `real_prof` | perfil por ambiente |
| `demo_tx`, `real_tx` | transações por ambiente |
| `statements` | extratos importados |
| `journey` | etapas e conclusão |
| `tracks` | IDs de trilhas concluídas |
| `reports` | relatórios gerados |

Falhas de leitura JSON, cota ou modo privado são absorvidas e fazem a aplicação retornar ao fallback em memória. Não há criptografia dos dados armazenados.

### 4.3 Hidratação

`useSyncExternalStore` mantém o primeiro render em modo estável para evitar divergência entre servidor e navegador. Antes da hidratação, a interface exibe dados demonstrativos e oculta coleções dependentes do navegador.

## 5. Regras de domínio

### 5.1 Fluxo de caixa

`calculateCashFlowSummary` considera apenas transações empresariais e ignora transferências próprias. Calcula:

- entradas: soma de `income`;
- saídas: soma de `expense`;
- saldo: entradas menos saídas;
- custos fixos: categorias `contas_fixas` e `impostos`;
- custos variáveis: saídas menos custos fixos;
- pessoais/misturadas: quantidade de transações com `isBusiness === false`.

O valor monetário é armazenado como `number` e formatado com `Intl.NumberFormat("pt-BR", { currency: "BRL" })`.

### 5.2 Simulação Price

`simulateLoanPrice` soma tarifas ao principal e calcula parcela fixa. Para taxa zero, divide o principal pelo prazo. Para taxa positiva, aplica a fórmula Price. Entradas com valor ou prazo não positivos retornam resultado zerado. `graceMonths` faz parte do contrato de entrada, mas não altera o cálculo atual.

### 5.3 Classificação de CSV

A importação CSV é deliberadamente heurística: identifica termos pessoais, transferências, serviços e categorias de saída no texto da descrição. As linhas são exibidas em rascunho para revisão antes de `addTransactionsBatch`. Arquivos acima de 2 MB ou com formato não reconhecido são rejeitados na interface.

### 5.4 Passaporte Financeiro

O relatório serializa um payload canônico com plataforma, versão, ambiente, período, negócio, totais e data; calcula SHA-256 localmente e gera um identificador `devnet_tx_*` demonstrativo. A verificação aceita hash hexadecimal de 64 caracteres ou calcula o hash do texto colado e compara com os relatórios locais.

## 6. Segurança, privacidade e conformidade

### Comportamento atual

- O hash é calculado no navegador.
- Dados bancários não são enviados por HTTP pelo código encontrado.
- O CSV de exportação é criado via Blob e download local.
- Não há autenticação, autorização, isolamento entre usuários ou recuperação de dados.

### Riscos relevantes para produção

1. `localStorage` é acessível por qualquer JavaScript executado na origem e não deve ser tratado como cofre de dados sensíveis.
2. Não existe controle de concorrência, backup ou sincronização entre dispositivos.
3. O ID Solana pode induzir interpretação incorreta se for apresentado como prova on-chain; a UI deve continuar identificando-o como demonstração.
4. Dados importados não possuem validação de esquema forte nem parser CSV completo para aspas, delimitadores e encoding variados.
5. A aplicação não possui testes automatizados no repositório.

## 7. Acessibilidade e experiência

O shell inclui skip link, navegação semântica, `aria-current`, `aria-label`, alvos mínimos de interação e menu móvel com fechamento por Escape. Componentes visuais usam classes utilitárias e tokens definidos em `globals.css`. O conteúdo e as mensagens estão em português brasileiro.

## 8. Decisões arquiteturais observadas

- O contexto é a única fonte de verdade do estado de negócio no cliente.
- As páginas permanecem responsáveis pela composição e pelos estados efêmeros de formulário.
- Catálogos de crédito e educação são dados estáticos em `demoData.ts`.
- O framework usa App Router e componentes client-side onde há hooks ou interação.
- O CSS global concentra tokens visuais, layout e componentes de estilo.

## 9. Validação realizada

| Verificação | Resultado |
|---|---|
| `npm run lint` | aprovado |
| `npm run build` | bloqueado pelo sandbox durante subprocesso do Turbopack/CSS (`Operation not permitted`) |
| testes automatizados | não configurados/encontrados |

O erro de build não apresentou diagnóstico de TypeScript ou de componente; ocorreu ao tentar criar um processo auxiliar para processar `src/app/globals.css`.

## 10. Convenções para manutenção

- Manter nomes de domínio em inglês no código e textos de produto em português.
- Adicionar novos campos aos tipos em `src/types/wavecredit.ts` antes de usá-los nas páginas.
- Centralizar regras financeiras em `src/lib/finance.ts`.
- Persistir mudanças por meio das funções do contexto, nunca diretamente nas páginas.
- Ao criar nova rota, atualizar o menu `NAV_ITEMS` do `AppShell` e os artefatos de arquitetura.
- Preservar a distinção `informed`/`extracted`/`estimated` em qualquer nova UI financeira.
- Não apresentar catálogo demonstrativo como oferta ou condição oficial.
