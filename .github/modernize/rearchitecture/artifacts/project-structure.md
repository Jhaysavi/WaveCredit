# Estrutura do projeto

## Classificação

Frontend web client-side baseado no App Router do Next.js. O repositório não contém backend, API route, banco ou monorepo.

## Módulos

- `src/app`: rotas, layout global e estilos globais.
- `src/components`: shell, cabeçalho e assistente transversal.
- `src/context`: estado global e persistência local.
- `src/data`: perfis, transações, etapas, oportunidades e trilhas demonstrativas.
- `src/lib`: cálculos financeiros e criptografia local.
- `src/types`: contratos TypeScript do domínio.
- `public`: ativos estáticos padrão.

## Entradas

- `src/app/layout.tsx`: metadata, fonte, `WaveCreditProvider` e `AppShell`.
- `src/app/page.tsx`: página `/`.
- `src/app/*/page.tsx`: páginas file-system do App Router.
- `src/next.config.ts` não existe; a configuração fica em `next.config.ts` na raiz.

## Camadas observadas

1. Apresentação e roteamento: `src/app`.
2. Componentes reutilizáveis: `src/components`.
3. Estado e casos de uso locais: `src/context`.
4. Domínio/utilidades: `src/lib`, `src/types`.
5. Dados iniciais: `src/data`.

## Áreas funcionais

Dashboard, lançamentos financeiros, extrato, saúde financeira, crédito, passaporte financeiro, jornada, educação e conta/ambiente.
