# WaveCredit

Aplicação web de organização financeira e preparação para crédito para pequenos negócios.

O MVP permite registrar receitas e despesas, importar movimentações via CSV com revisão, acompanhar o fluxo de caixa, simular crédito de forma educativa, seguir uma jornada de preparação, consultar conteúdos de educação financeira e gerar um Passaporte Financeiro com hash local de integridade.

> **Status:** MVP demonstrativo/client-side. Os dados são armazenados localmente no navegador e não existe backend, autenticação ou banco de dados nesta versão.

## Sumário

- [Fichas e documentação](#fichas-e-documentação)
- [Funcionalidades](#funcionalidades)
- [Stack](#stack)
- [Executar localmente](#executar-localmente)
- [Scripts](#scripts)
- [Estrutura](#estrutura)
- [Limitações do MVP](#limitações-do-mvp)
- [Validação](#validação)

## Fichas e documentação

- [Ficha técnica do MVP](./docs/mvp-technical-sheet.md)
- [Documentação técnica completa](./docs/technical-architecture.md)
- [Índice da documentação](./docs/README.md)
- [Índice arquitetural estruturado](./.github/modernize/rearchitecture/artifacts/architecture_index.md)

## Funcionalidades

| Área | Entregas |
|---|---|
| Dashboard | Saldo do período, entradas, saídas, alertas, movimentações recentes e progresso |
| Vendas e despesas | Lançamento manual e importação CSV com classificação e revisão |
| Movimentações | Consulta, busca, filtros, edição e exclusão |
| Saúde financeira | Custos fixos, custos variáveis, margem e projeção parametrizada |
| Crédito | Simulação de parcela pelo sistema Price e catálogo demonstrativo |
| Passaporte Financeiro | Relatório, hash SHA-256 local, exportação CSV e verificação |
| Jornada | Checklist de preparação para crédito |
| Educação | Trilhas, atividades, quiz e conclusão persistida |
| Conta | Perfil, alternância entre demonstração/dados reais e reset do ambiente |

## Stack

- Next.js 16.5.0 com App Router e Turbopack.
- React 19.3.1.
- TypeScript com modo estrito.
- Tailwind CSS 4.3.3.
- Lucide React para ícones.
- localStorage para persistência local.
- Web Crypto API para SHA-256 no navegador.

## Executar localmente

Requisitos: Node.js compatível com o projeto e npm.

~~~bash
npm install
npm run dev
~~~

Acesse http://localhost:3000.

Para executar a versão de produção:

~~~bash
npm run build
npm start
~~~

## Scripts

| Comando | Finalidade |
|---|---|
| npm run dev | inicia o servidor de desenvolvimento |
| npm run lint | executa o ESLint |
| npm run build | gera o build de produção |
| npm start | inicia o servidor de produção |

## Estrutura

~~~text
src/
├── app/          rotas, layout e CSS global
├── components/   shell, navegação, cabeçalho e assistente
├── context/      estado global e persistência local
├── data/         dados iniciais e catálogos demonstrativos
├── lib/          cálculos financeiros e criptografia
└── types/        contratos TypeScript do domínio
docs/             documentação funcional e técnica
~~~

## Limitações do MVP

- Os dados ficam somente no navegador e podem ser perdidos ao limpar o armazenamento.
- Não há login, usuários, sincronização entre dispositivos, backup ou recuperação.
- localStorage não deve ser tratado como armazenamento seguro para dados sensíveis.
- O identificador devnet_tx_* é demonstrativo; não representa uma transação Solana real.
- O simulador de crédito não substitui CET, análise ou aprovação de instituição financeira.
- A importação CSV usa classificação heurística e ainda não oferece parser completo para todos os formatos.
- Não há API ou integração bancária real.
- Não há suíte de testes automatizados no repositório.

## Validação

- npm run lint: aprovado.
- npx tsc --noEmit: aprovado.
- npm run build: na revisão atual, o Turbopack falhou no ambiente sandbox ao criar um processo auxiliar para processar CSS (Operation not permitted). O erro não apontou falha de TypeScript.

Para detalhes de arquitetura, dados, regras financeiras, segurança e manutenção, consulte a [documentação técnica completa](./docs/technical-architecture.md).
