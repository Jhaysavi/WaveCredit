# Stack atual

## Runtime e linguagem

- TypeScript com `strict: true`.
- React `19.3.1` e React DOM `19.3.1`.
- Next.js `16.5.0` com App Router e Turbopack configurado.
- Node types `^20`.

## Dependências de produção

- `clsx` `^2.1.1`.
- `lucide-react` `^1.88.0`.
- `tailwind-merge` `^3.7.3`.

## Dependências de desenvolvimento

- `@tailwindcss/turbopack` `4.3.3`.
- `tailwindcss` `4.3.3`.
- `eslint` `^10`.
- `eslint-config-next` `16.5.0`.
- `typescript` `^5`.

## Configuração

- `next.config.ts`: raiz Turbopack e loader CSS `@tailwindcss/turbopack`.
- `tsconfig.json`: alias `@/*` para `src/*`, resolução `bundler`, JSX React e sem emissão.
- `eslint.config.mjs`: regras Next Core Web Vitals e TypeScript.
- `src/app/globals.css`: tokens, layout e estilos globais.

## Integrações e persistência

Não foram identificados SDKs de banco, clientes HTTP, autenticação, filas ou serviços externos. A persistência é `localStorage`; SHA-256 usa Web Crypto API do navegador.

## Observações de compatibilidade

O projeto inclui `AGENTS.md` gerado pelo Next.js instalado. Alterações em APIs ou convenções devem consultar `node_modules/next/dist/docs/` da versão instalada. A configuração atual usa App Router e componentes client-side com hooks.
