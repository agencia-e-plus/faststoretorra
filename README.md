# Lojas Torra — storefront standalone

Aplicação Next.js 16 / React 19 com App Router e React Server Components,
integrações VTEX por GraphQL local e conteúdo do Deco CMS. O código da raiz é a
fonte de verdade: desenvolvimento, build e produção não dependem de
`@faststore/cli`, `@faststore/core` ou de uma árvore `.faststore/`.

A migração e sua evidência de desempenho estão em
[docs/standalone-migration.md](docs/standalone-migration.md). Uma pontuação de
referência anterior à migração não certifica a nova implementação.

## Ambiente e comandos

Use Node 24 conforme o `package.json` e Bun no PATH para desenvolvimento e testes.
`bunfig.toml` também gera `yarn.lock`, necessário no WebOps. Mantenha os
lockfiles alinhados. Os comandos de geração GraphQL, build e start também funcionam
com `npm run` ou `yarn`, sem exigir Bun no ambiente de produção/WebOps.

```bash
bun install
bun run dev
```

| Comando                                 | Finalidade                                               |
| --------------------------------------- | -------------------------------------------------------- |
| `bun run dev`                           | Gera GraphQL/Deco e inicia o Next em desenvolvimento.    |
| `bun run build`                         | Gera os artefatos e executa o build de produção do Next. |
| `bun run start`                         | Serve o build de produção da raiz.                       |
| `bun run generate`                      | Recria schema, tipos e operações GraphQL persistidas.    |
| `bun run deco:runtime`                  | Compila o runtime Deco, blocos e tabela de redirects.    |
| `bun run deco:generate`                 | Atualiza os artefatos de schema/metadados Deco.          |
| `bun run test:deco-cms`                 | Gera o runtime e testa o contrato CMS/draft.             |
| `bun test scripts/graphql-http.test.ts` | Testa operações persistidas e isolamento HTTP.           |
| `bun run icons`                         | Recria o sprite SVG e os tipos de ícones.                |
| `bun run fmt`                           | Formata o repositório; revise o escopo do diff.          |

Variáveis públicas devem existir durante o build para o Next incluí-las no
cliente. Credenciais VTEX pertencem apenas ao ambiente server-side; nunca
serializar `VTEX_APP_KEY` ou `VTEX_APP_TOKEN` em props, HTML ou configuração
pública. Não acrescente credenciais a commits, logs ou evidências de performance.

## Onde fica cada responsabilidade

| Local                                  | Responsabilidade                                                               |
| -------------------------------------- | ------------------------------------------------------------------------------ |
| `src/app/`                             | Rotas, layouts RSC, metadados e handlers HTTP.                                 |
| `src/faststore/`                       | Composição local da API, contexto de página e stores/queries usados pela loja. |
| `src/graphql/`                         | Schema e resolvers VTEX/customizados do BFF.                                   |
| `api/`                                 | Schema, documentos e tipos gerados a partir das fontes locais.                 |
| `src/server/deco-cms-adapter.ts`       | Resolução explícita do conteúdo Deco.                                          |
| `src/server/deco-draft.ts`             | Pointer de draft, allowlists e snapshot isolado por requisição.                |
| `src/components/sections/`             | Implementação das seções da storefront.                                        |
| `src/sections/`, `src/apps/`, `.deco/` | Contratos do editor, configuração e conteúdo Deco existentes.                  |
| `tailwind.css`                         | Única entrada de estilos Tailwind v4 da aplicação.                             |
| `icons/`, `public/sprites.svg`         | Fontes e artefato do sistema SVG existente.                                    |

Mantenha layouts e resolução de conteúdo no servidor. Aplique `use client`
somente nas fronteiras que realmente precisam de hooks, eventos ou APIs do
navegador; não transforme o registro inteiro de CMS em um bundle cliente.

## Renderização e cache

Páginas públicas cacheáveis usam ISR de **600 segundos**. O PDP mantém seu
snapshot de produto/SEO no servidor e a atualização de ofertas e variantes no
cliente. A listagem conserva a escolha Algolia/VTEX da loja e do CMS; a busca
`/s` mantém o fluxo VTEX existente.

Sessões, carrinho, autenticação e drafts não podem entrar em cache público.
Leituras de cookies/headers do visitante não devem tornar a árvore pública
inteira dinâmica. Teste isolamento de draft e comportamento do CDN na preview,
além do build local.

O BFF aceita operações GraphQL persistidas conhecidas. Mutations exigem POST;
respostas personalizadas e respostas que escrevem cookies são privadas.
A composição direta dos pacotes FastStore necessários não autoriza reintroduzir
o runtime gerado do core.

## Conteúdo e preview Deco

O CMS efetivo é **Deco**, mesmo que configuração histórica mencione Content
Platform. Preserve nomes de seções, referências globais, ordem dos blocos, slugs,
assets e contratos do editor. Não execute o antigo `faststore cms-sync` para
este fluxo.

O build de `scripts/deco/build-runtime.ts` gera o runtime local, snapshots de
blocos e redirects a partir das fontes versionadas. Não edite esses artefatos
gerados à mão nem substitua o CMS por um dataset reduzido para melhorar PSI.

O Studio fornece `?__draft=<pointer>`. O pointer contém a origem permitida do
decofile, um grant e a versão. A integração preserva o cookie HttpOnly
`__deco_draft`, e `?__draft=off` retorna ao publicado. O caminho de draft deve
ser dinâmico e isolado; não modificar internals do Next para burlar seu cache.
Não basta a presença de um parâmetro ou header arbitrário para autorizar acesso.

| Variável                     | Finalidade                                                 |
| ---------------------------- | ---------------------------------------------------------- |
| `DECO_ALLOWED_PREVIEW_HOSTS` | Hosts adicionais de preview; `none` desliga o recurso.     |
| `DECO_SITE_NAME`             | Derivação dos domínios de preview Deco quando configurada. |
| `DECO_PREVIEW_API_DOMAINS`   | Allowlist das origens da API que fornece drafts.           |

Os hosts próprios já definidos na implementação continuam válidos; valores
vazios não devem ser documentados como desligando automaticamente esses defaults.

## Estilos e mídia

Use utilities Tailwind v4 mobile-first e tokens de marca declarados em
`@theme`. Prefira a escala padrão mais próxima: `w-9` em vez de `w-[37px]`.
Não introduza Sass, CSS Modules, seletores de componente, DaisyUI, folha vendor
ou outra entrada CSS de rota. Variantes de estado e pseudo-elementos não são
uma licença para reintroduzir valores visuais mágicos.

Preserve o visual mais próximo possível, as opções do CMS e acessibilidade.
Reserve geometria de header, hero e carrosséis no HTML inicial. A primeira
imagem visível não deve depender da hidratação para ser descoberta.
Verifique fontes e URLs de assets tanto no build quanto na preview publicada.

## Scripts e analytics

GA permanece no container GTM existente. O loader usa `next/script` e uma
única liberação compartilhada por primeira interação ou fallback de 60 segundos.
O fallback controla somente carregamento: nunca concede consentimento.

A fonte real de consentimento de Torra ainda está em confirmação durante a
migração; o gate provisório não deve ser confundido com integração CMP concluída.
A validação final exige GTM funcional sob a política aprovada, sem desabilitar
tags para melhorar a medição. Visitas encerradas antes do carregamento podem
não ser reportadas, conforme o tradeoff aceito.

## Entrega e validação

Toda a migração usa uma única PR para `main`. Cada rodada é commitada e enviada
à mesma branch; a URL de preview é obtida da API de deployments do GitHub e
associada ao SHA exato. Registre a medição de homepage mobile no Google PSI.
O gate numérico é um resultado válido de Performance **maior que 90** para o
commit final, sem substituir conteúdo ou medir uma página de proteção.

Além do score, valide build, geração, navegação, busca, PDP, carrinho, checkout,
CMS/draft, redirects, cookies, teclado e scripts após interação. A entrega da PR
não inclui merge nem publicação em produção.
