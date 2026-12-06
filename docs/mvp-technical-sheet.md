# WaveCredit — ficha técnica do MVP

## 1. Identificação

| Campo | Especificação |
|---|---|
| Produto | WaveCredit |
| Versão | MVP demonstrativo 0.1.0 |
| Categoria | Organização financeira e preparação para crédito |
| Público-alvo | Pequenos negócios e empreendedoras |
| Idioma da interface | Português brasileiro |
| Tipo de aplicação | Web responsiva client-side |
| Estado de maturidade | Protótipo funcional/MVP, sem serviços de produção |

## 2. Proposta de valor

Ajudar a pessoa empreendedora a organizar dados financeiros, compreender o próprio fluxo de caixa e se preparar para conversar sobre crédito com mais clareza, sem prometer aprovação ou substituir uma instituição financeira.

## 3. Objetivo do MVP

Validar a experiência central:

~~~text
registrar dados → entender o caixa → simular impacto → organizar evidências → avançar na jornada
~~~

## 4. Escopo funcional

### Incluído

- Dashboard financeiro com indicadores derivados.
- Cadastro manual de movimentações.
- Importação de CSV com limite de 2 MB e revisão antes da confirmação.
- Separação de ambiente demonstrativo e ambiente real.
- Separação de movimentações empresariais e pessoais/misturadas.
- Busca, filtros e exclusão de movimentações.
- Cálculo de fluxo de caixa e custos.
- Projeção simples com premissa de crescimento configurável.
- Simulação de empréstimo pelo sistema Price.
- Catálogo estático de oportunidades de crédito.
- Jornada de preparação com etapas concluídas.
- Trilhas de educação financeira e quiz.
- Geração de Passaporte Financeiro.
- Hash SHA-256 local e exportação CSV.

### Fora do escopo

- Open Finance e conexão bancária.
- Aprovação, contratação ou oferta de crédito.
- Backend, banco de dados e sincronização.
- Multiusuário, login e controle de permissões.
- Análise de risco regulatória.
- Transação real na rede Solana.
- Parser universal de OFX/PDF.

## 5. Arquitetura técnica

| Camada | Implementação |
|---|---|
| Interface | Páginas Next.js em src/app |
| Componentes | AppShell, PageHeader e GuideAssistant |
| Estado | WaveCreditContext com React Context e hooks |
| Domínio | Tipos em src/types, cálculos em src/lib/finance.ts |
| Integridade | Web Crypto API em src/lib/crypto.ts |
| Dados iniciais | src/data/demoData.ts |
| Persistência | localStorage com prefixo wavecredit_v1_ |
| Comunicação externa | Nenhuma identificada |

## 6. Rotas do MVP

| Rota | Caso de uso |
|---|---|
| / | visão geral do negócio |
| /vendas-despesas | registrar/importar movimentações |
| /movimentacoes | consultar e gerenciar lançamentos |
| /saude-financeira | analisar caixa e projeções |
| /credito | simular crédito e consultar oportunidades |
| /passaporte | gerar e verificar relatório |
| /jornada | acompanhar preparação |
| /educacao | estudar e responder quizzes |
| /conta | gerenciar perfil e ambiente |

## 7. Modelo mínimo de dados

### Transaction

Representa uma movimentação financeira. O amount é sempre positivo; o campo type determina se é entrada, saída ou transferência. isBusiness define se participa dos cálculos empresariais.

### BusinessProfile

Representa a pessoa e o negócio, incluindo formalização, segmento, tempo de atividade e saldo informado.

### FinancialPassportReport

Representa um snapshot dos totais do ambiente atual, com versão, período, hash e identificador demonstrativo.

### ImportedStatement

Representa o histórico de um arquivo importado e seu status de revisão.

## 8. Regras essenciais

1. Transferências próprias não entram em entradas ou saídas do fluxo.
2. Apenas transações empresariais entram no saldo operacional.
3. contas_fixas e impostos compõem custos fixos.
4. Custos variáveis são as demais saídas empresariais.
5. Projeções são estimativas e exigem pelo menos três transações empresariais.
6. A simulação Price é educativa e não calcula CET oficial.
7. Importações precisam passar por revisão antes da persistência.
8. Dados demo e reais usam coleções e chaves separadas.
9. O hash comprova a correspondência do payload local, não a autenticidade do dado bancário.

## 9. Requisitos não funcionais

- Interface responsiva para desktop e mobile.
- Navegação por teclado com skip link.
- Uso de elementos semânticos e atributos ARIA nos principais controles.
- TypeScript estrito.
- ESLint configurado com regras Next Core Web Vitals.
- Feedback visual para estados de validação, conclusão e ambiente.
- Nenhum dado financeiro enviado por rede pelo código atual.

## 10. Segurança e privacidade no MVP

### Garantias atuais

- Separação visual e lógica entre demo e real.
- Cálculo local do hash.
- Exportação local via Blob.
- Ausência de chamadas HTTP de dados financeiros no código atual.

### Advertências

- O armazenamento local não oferece proteção contra XSS ou acesso por scripts da origem.
- Não há criptografia em repouso, autenticação ou autorização.
- O reset do ambiente remove dados locais daquele ambiente sem mecanismo de recuperação.
- O catálogo de crédito é demonstrativo e deve permanecer identificado como tal.

## 11. Critérios de aceite do MVP

- [ ] A aplicação inicia em / e permite navegar por todas as áreas.
- [ ] É possível registrar uma entrada e uma saída manuais.
- [ ] O dashboard reflete os lançamentos empresariais registrados.
- [ ] Transferências e lançamentos pessoais não distorcem o saldo operacional.
- [ ] Um CSV válido pode ser revisado e confirmado antes de salvar.
- [ ] A troca para dados reais não mistura transações demonstrativas.
- [ ] A saúde financeira exibe a limitação quando há menos de três transações.
- [ ] O simulador mostra parcela, total pago e juros estimados.
- [ ] O Passaporte gera hash e permite verificar o hash armazenado.
- [ ] npm run lint e npx tsc --noEmit executam sem erros.

## 12. Próxima evolução recomendada

1. Criar testes unitários para finance.ts, classificação CSV e geração de hash.
2. Extrair persistência para uma camada de repositório testável.
3. Definir backend, autenticação e banco antes de armazenar dados reais.
4. Implementar validação de schema e parser CSV robusto.
5. Adicionar observabilidade, tratamento de erros e backup.
6. Substituir catálogo estático por fonte oficial versionada, com data de atualização.
7. Revisar o fluxo de Passaporte antes de qualquer alegação de prova on-chain.
