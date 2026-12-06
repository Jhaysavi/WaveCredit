# Modelo de dados atual

## Entidades e contratos

### `Transaction`

Identifica uma entrada, saída ou transferência. Campos: `id`, `description`, `amount` positivo, `date` YYYY-MM-DD, `type`, `category`, `paymentMethod`, `notes`, `origin`, `isBusiness`, `statementId` opcional e `createdAt`.

### `ImportedStatement`

Representa um arquivo importado: identificador, nome, tipo `CSV|OFX|PDF`, data de upload, quantidade de registros e status `pending_review|confirmed|discarded`.

### `BusinessProfile`

Perfil do negócio: proprietária, negócio, segmento, formalização, meses de atividade e saldo bancário informado.

### `JourneyStep`

Etapa numerada da jornada, com título, descrição, justificativa, conclusão e rota relacionada.

### `CreditOpportunity`

Catálogo estático de oportunidade de crédito com instituição, público, critérios, faixa de valor, taxas, CET textual, prazo, carência, garantias, documentos, fonte e compatibilidade calculada/registrada.

### `FinancialPassportReport`

Snapshot resumido de fluxo: versão, período, totais, resultado líquido, hash SHA-256, ID Solana demonstrativo opcional e ambiente.

## Relacionamentos observados

- `Transaction.statementId` pode referenciar um `ImportedStatement`.
- `FinancialPassportReport` é gerado a partir do conjunto de `Transaction` visível no ambiente atual e do `BusinessProfile` atual.
- `JourneyStep.href` aponta para uma rota funcional.
- `CreditOpportunity` e `EducationTrack` são catálogos independentes de transações.

## Persistência

Não há tabelas ou ORM. Os objetos são serializados como JSON em `localStorage`, sob chaves versionadas pelo prefixo `wavecredit_v1_`.

## Limites de integridade

Não há schema validator, migração de armazenamento, chave estrangeira validada, transação persistente ou controle de versão concorrente. O hash protege a representação canônica do relatório gerado, não a autenticidade da origem dos dados.
