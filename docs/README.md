# Documentação do WaveCredit

## Objetivo

O WaveCredit é uma aplicação web de apoio à organização financeira e preparação para crédito de pequenos negócios. A interface combina registro de movimentações, análise de fluxo de caixa, simulação educativa de crédito, trilha de preparação, educação financeira e geração de um Passaporte Financeiro verificável.

## Navegação da documentação

- [Ficha técnica do MVP](./mvp-technical-sheet.md)
- [Arquitetura técnica](./technical-architecture.md)
- [Estrutura do projeto](../.github/modernize/rearchitecture/artifacts/project-structure.md)
- [Stack atual](../.github/modernize/rearchitecture/artifacts/tech-stack.md)
- [Modelo de dados](../.github/modernize/rearchitecture/artifacts/data-model.md)
- [Índice arquitetural por unidade](../.github/modernize/rearchitecture/artifacts/architecture_index.md)

## Como executar

```bash
npm install
npm run dev
```

A aplicação fica disponível em `http://localhost:3000`.

## Comandos de qualidade

```bash
npm run lint
npm run build
npm start
```

O lint foi executado com sucesso durante esta revisão. O build foi tentado com Next.js 16.5.0 e encontrou uma restrição do ambiente sandbox ao criar o processo auxiliar do Turbopack durante o processamento de CSS; veja a seção de validação em [Arquitetura técnica](./technical-architecture.md).

## Limites atuais

- Não há API, banco de dados, autenticação ou servidor de persistência no repositório.
- Os dados são armazenados localmente no navegador via `localStorage`.
- O conteúdo de demonstração e o conteúdo real são separados por chaves de armazenamento.
- O identificador Solana gerado pela aplicação é demonstrativo; não é uma transação real na rede.
- As simulações de crédito são educacionais e não representam oferta, aprovação ou CET oficial.
