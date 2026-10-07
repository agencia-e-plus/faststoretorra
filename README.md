# Lojas Torra — VTEX FastStore

Loja headless **Lojas Torra** com **[VTEX FastStore](https://developers.vtex.com/docs/guides/faststore/)**: **Next.js** e **React**, CLI `@faststore/cli`, estilos com **Tailwind CSS** e conteúdo configurável no admin VTEX via **JSON Schema** (`sections.json`).

- **Frontend**: componentes React e CSS gerado a partir de `tailwind.css`.
- **CMS**: seções descritas por schemas nos componentes; o arquivo `cms/faststore/sections.json` é gerado para o fluxo FastStore.
- **Ícones**: SVGs em `icons/` viram sprites em `public/` e tipos em `src/components/ui/IconTypes.ts`, consumidos pelo componente `Icon`.

---

## Pré-requisitos

- **Node.js** (o projeto declara Volta com Node `18.19.0`).
- **[Bun](https://bun.sh)** no `PATH` para instalar dependências e executar os scripts da raiz (veja abaixo).

### Uso de Bun — recomendação forte

Embora seja tecnicamente possível instalar dependências com **npm**, **Yarn** ou **pnpm**, **este repositório assume e testa o fluxo com Bun**. Use **Bun** como gerenciador e runtime de scripts na sua máquina.

**Por quê:**

| Motivo                              | Detalhe                                                                                                                                                                                                                                                                                 |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Rapidez**                         | Instalação e execução de scripts costumam ser bem mais rápidas que com ecossistema Node + npm clássico.                                                                                                                                                                                 |
| **Compatibilidade com o projeto**   | O `package.json` chama `bun` explicitamente em vários scripts (`dev`, `setup`, `gens`, `icons`, `prepub`, etc.). O lockfile e o dia a dia da equipe são pensados em cima do Bun.                                                                                                        |
| **Exigência da VTEX (`yarn.lock`)** | O **`bunfig.toml`** define `[install.lockfile] print = "yarn"`: ao instalar com **`bun install`**, o Bun **gera ou atualiza o `yarn.lock`**, exigência da **VTEX** para o build da loja.                                                                                                |
| **Scripts auxiliares**              | Fluxos como geração de ícones (`scripts/generate-icons.ts`), CMS (`scripts/gens.ts`) e outros `.ts` na pasta `scripts/` rodam como **`bun …/arquivo.ts`**. Substituir por `tsx`, `ts-node` ou equivalentes **não é suportado** e costuma quebrar ou divergir do comportamento esperado. |
| **Menos atrito**                    | Um único CLI cobre instalar pacotes e executar TypeScript sem pipeline extra de compilação só para scripts pontuais.                                                                                                                                                                    |

**CLI do Bun no ambiente:** os scripts do `package.json` chamam o executável **`bun`** (por exemplo `bun scripts/gens.ts`). Ele precisa estar **instalado e no `PATH`** — veja [bun.sh](https://bun.sh). O projeto inclui **`@types/bun`** em `devDependencies` para tipagem ao editar os `.ts` em `scripts/`; isso não substitui o binário do Bun.

Se, por política, outro gerenciador for usado só para **`npm install` / `yarn install`**, os pacotes até podem ser resolvidos, mas **qualquer script que invoque `bun` continua exigindo o Bun instalado**. Por isso o fluxo suportado e descrito aqui é **`bun install`** + **`bun run …`**.

---

## Instalação

```bash
bun install
```

Use **`bun install`** (não apenas um gerenciador “equivalente”) para alinhar lockfile, resolução de dependências e o fluxo descrito neste README.

---

## Como rodar

Na raiz do repositório (espelha os `scripts` do `package.json`):

| Comando                   | Descrição                                                                                               |
| ------------------------- | ------------------------------------------------------------------------------------------------------- |
| `bun run dev`             | `concurrently`: **`faststore dev`** e **`start:tailwind`** em paralelo (Tailwind em watch). Uso diário. |
| `bun run start:faststore` | Só `faststore dev` (sem Tailwind em watch).                                                             |
| `bun run start:tailwind`  | Só Tailwind em watch: `npx @tailwindcss/cli` de `tailwind.css` → `src/styles.generated.css`.            |
| `bun run tailwind`        | Gera o CSS **uma vez** (mesmo CLI, **sem** `--watch`). Útil antes de commit ou no `prepub`.             |
| `bun run build`           | Build de produção (`faststore build`).                                                                  |
| `bun run start`           | Servidor após build (`faststore start`).                                                                |
| `bun run test`            | Testes (`faststore test`).                                                                              |
| `bun run setup`           | `clear` → `bun install` → `prepub` (limpa artefatos, reinstala deps e roda preparação).                 |
| `bun run clear`           | Remove `node_modules`, `.next` e `.faststore`.                                                          |
| `bun run prepub`          | `tailwind` (1×) → `icons` → `gens` → `fmt` (pipeline antes de publicar / alinhar artefatos).            |
| `bun run fmt`             | `prettier --write .`                                                                                    |

Fluxo típico: **`bun run dev`** e abrir a URL que o CLI mostrar no terminal.

---

## Geração de ícones

1. Coloque ou edite arquivos **`.svg`** na pasta **`icons/`** na raiz (não em `public/`). O nome do arquivo sem `.svg` vira o **id** do símbolo (ex.: `ArrowLeft.svg` → `ArrowLeft`).
2. Execute:

```bash
bun run icons
```

O script `scripts/generate-icons.ts`:

- Lê os `.svg` em `icons/` e monta `<symbol id="…">`, preservando os atributos e o desenho de cada arquivo.
- Grava **`public/sprites-ui.svg`** com os nomes encontrados como literais em `src/components/` e `.deco/blocks/`, e **`public/sprites-extra.svg`** com os demais. Símbolos que compartilham IDs ou referências SVG ficam juntos.
- Mantém **`public/sprites.svg`** com o catálogo completo para compatibilidade com páginas em cache e referências diretas existentes.
- Gera **`src/components/ui/IconTypes.ts`** (`icons`, tipo `AvailableIcons` e lista `extraIcons`).

Use `<Icon id="NomeDoIcone" />`: o componente escolhe o sprite automaticamente, mantendo todos os nomes disponíveis, inclusive valores dinâmicos ou vindos do CMS. Rode `bun run icons` novamente ao adicionar SVGs ou alterar os ícones usados nos componentes e no conteúdo local. Não edite os sprites ou tipos gerados manualmente.

Os SVGs ficam diretamente em `public/` para serem copiados pelo FastStore CLI, cujo filtro de arquivos públicos também verifica os nomes das pastas.

Cada SVG deve ser um documento `<svg>…</svg>` válido; a abertura vira `<symbol id="NomeDoArquivo">`.

---

## `sections.json` e `cms-sync`

| Arquivo                       | Papel                                                                                        |
| ----------------------------- | -------------------------------------------------------------------------------------------- |
| `cms/faststore/sections.json` | Gerado — não editar na mão em rotina.                                                        |
| `cms/faststore/sections.ts`   | Fonte: array com **`name`** + **`schema`** (`SchemaObject`) por seção (ex.: `HeaderSchema`). |

Só regerar **`sections.json`** a partir de `sections.ts` (sem falar com o CMS):

```bash
bun run gens
```

Isso executa **apenas** `bun scripts/gens.ts`: monta o JSON a partir das seções registradas e grava `cms/faststore/sections.json`. **Não** roda `faststore cms-sync`.

Regerar o JSON **e** sincronizar com o CMS VTEX:

```bash
bun run sync
```

Isso é o encadeamento **`bun run gens`** (atualiza `sections.json`) **+** **`faststore cms-sync`**. Ou seja, `sync` **sempre** passa pelo `gens` antes do sync.

Para rodar **somente** `faststore cms-sync` (sem regerar o JSON pelo script deste repo), use o CLI direto na raiz: `npx faststore cms-sync` ou o binário exposto pelo `@faststore/cli` no seu ambiente.

---

## Schemas nos componentes (para o CMS ler)

1. Use **`SchemaObject<Props>`** e tipos relacionados em **`src/typings/types.d.ts`** para o JSON Schema ficar alinhado às props em TypeScript.
2. No módulo da UI (ex.: `Header`, `Banner`), exporte uma constante **`…Schema`** (`type: 'object'`, `properties`, `title`, etc.) — padrão do repositório, não `Componente.schema` em classe.
3. Em **`cms/faststore/sections.ts`**, importe o schema e acrescente ao array: `{ name: 'NomeNoCMS', schema: HeaderSchema }` (veja o `Header` atual).
4. Rode **`bun run gens`** para atualizar só o `sections.json` local, ou **`bun run sync`** se também precisar enviar as definições ao CMS VTEX.

O **`gens.ts`** serializa cada entrada com **`name`** e **`schema`**; faltando um dos dois ou com `schema` inválido, o fluxo quebra na geração ou no TypeScript.

### Resumo

| Passo | Ação                                                              |
| ----- | ----------------------------------------------------------------- |
| 1     | Props tipadas + export `…Schema` como `SchemaObject<Props>`       |
| 2     | Reutilizar schemas de filhos em `properties` quando fizer sentido |
| 3     | Entrada em `cms/faststore/sections.ts` (`name` + `schema`)        |
| 4     | `bun run gens` ou `bun run sync` (se for publicar no CMS)         |

---

## Exemplo: Immer + schema derivado do `Banner` (`AlertCarousel`)

Em `src/components/header/alert-carousel/index.tsx`, o schema dos itens reaproveita **`BannerSchema`**, removendo `width` e `height` de `image` (dimensões vêm da config mobile/desktop).

```ts
import { produce } from 'immer';
import { BannerSchema } from '../../ui/Banner';

const alertCarouselBannerItemSchema = produce(BannerSchema, (draft) => {
	delete draft.properties.image?.properties?.width;
	delete draft.properties.image?.properties?.height;
});

export const AlertCarouselSchema: SchemaObject<AlertCarouselProps> = {
	title: 'Alertas',
	type: 'object',
	properties: {
		mobile: {
			type: 'object',
			title: 'Configuração de banners - Mobile',
			properties: {
				width: { type: 'number', title: 'Largura' },
				height: { type: 'number', title: 'Altura' },
				items: {
					type: 'array',
					title: 'Banners',
					items: alertCarouselBannerItemSchema,
				},
			},
		},
		desktop: {
			/* espelhar mobile (largura, altura, items) — ver `alert-carousel/index.tsx` */
		},
	},
};
```

O **`produce`** do [Immer](https://immerjs.github.io/immer/) evita clonar manualmente o schema inteiro só para remover duas chaves. `SchemaObject` e `AlertCarouselProps` vêm dos tipos do projeto (`types.d.ts` e props do componente).

---

## Referência rápida

| Objetivo                                            | Comando            |
| --------------------------------------------------- | ------------------ |
| Desenvolvimento (app + Tailwind)                    | `bun run dev`      |
| Sprite + tipos de ícones                            | `bun run icons`    |
| Só `sections.json` (sem `cms-sync`)                 | `bun run gens`     |
| `sections.json` + `faststore cms-sync`              | `bun run sync`     |
| Tailwind 1× (sem watch)                             | `bun run tailwind` |
| Preparar artefatos (tailwind + ícones + gens + fmt) | `bun run prepub`   |
| Limpar + instalar + prepub                          | `bun run setup`    |
| Build                                               | `bun run build`    |

## Deco CMS (`@decocms/blocks` v8)

O conteúdo das páginas vem do Deco CMS (`.deco/blocks/*.json`), não do Content Platform da VTEX.
Como o FastStore não é ejetado, a integração é feita por dois monkey-patches do próprio site
(cola do site, sem hook oficial do FastStore nem binding do `@decocms/blocks`):

- `src/server/deco-cms-adapter.ts` substitui o cliente `@vtex/client-cp` que o content service do
  FastStore usa: cada página é resolvida com `createCMS` (`cms.forRelease()` / `cms.forDraft()`)
  e devolvida no formato `{ $componentKey, data, name }` que o `RenderSections` do FastStore
  consome. As seções são renderizadas pelo FastStore; o Deco só resolve as props.
- `src/server/deco-draft-next-patch.ts` faz o `?__draft=` funcionar em páginas SSG (ver abaixo).

O FastStore só compila algumas pastas da loja, então o SDK e o block map (`.deco/index.ts`) são
empacotados em `src/server/vendor/deco-cms.cjs` (commitado, não editar) por
`scripts/deco/build-runtime.ts`, que também grava o conteúdo gerado por `deco content`
(`src/server/vendor/deco-blocks.json` e `deco-content.json`, ignorados pelo git), a tabela de
redirects e os defaults de `skipLazyLoadingSection` (lidos de `.deco/schema.gen.json`).

| Objetivo                                         | Comando                                                   |
| ------------------------------------------------ | --------------------------------------------------------- |
| Regenerar schema, conteúdo e checar o conteúdo   | `bun run deco:generate`                                   |
| Rebuild do runtime vendorizado + conteúdo        | `bun run deco:runtime`                                    |
| Editar no site editor, contra o dev server local | `bun run dev` e, em outro terminal, `bun run site-editor` |
| Testes do adapter                                | `bun run test:deco-cms`                                   |

- `.deco/index.ts` é o block map: cada seção (`src/sections/*.tsx`, cujo `Props` é o formulário do
  editor) devolve `{ component, props }`, onde `component` é a chave registrada em
  `src/components/index.tsx`. Nomes v7 (`site/sections/X.tsx`) ficam como aliases.
- Blocos salvos cujos nomes diferem só por maiúsculas/minúsculas quebram em disco
  case-insensitive (macOS): `build-runtime.ts` falha se encontrar um par assim.
- O `build` roda `deco check`: conteúdo que o check rejeita (um save no Studio, um
  `deco:import`) falha o deploy. O `deco:import` aplica as mesmas regras de limpeza
  (`scripts/deco/check-clean.ts`) e roda `deco check` no fim; rode `bun run deco:generate`
  antes de commitar conteúdo editado à mão.
- SEO: o formulário de SEO do editor edita `seo`, que tem precedência sobre o `__settings.seo`
  importado do FastStore CMS. O tipo de página dos templates (PLP/PDP/busca) vem do
  `__cms.contentType` ou, se um save no editor descartar esse campo não declarado, do path
  sintético `/__faststore-cms/<tipo>/<id>`. Os demais campos de `__settings` (`template`,
  `productGallery`, `regionalization`, `deliveryPromise`, em poucos templates) não são
  declarados no schema. O Studio atual preserva esses campos (o save de seções e de SEO grava a
  página inteira), mas a doc do v8 não garante isso: revise o diff de um save nesses templates.
- `skipLazyLoadingSection` (seções renderizadas no SSR) vem do `default` no schema de cada seção
  e do block map (`.deco/index.ts`), não dos aliases v7.

## Fast Preview (`?__draft=`)

O deco Studio gera links de preview com um pointer na URL da própria página:

```
https://<host>/<path>?__draft=<apiHost>/api/<org>/decofile/<vMcpId>/<branch>/changes?token=…@<version>
```

O storefront lê esse `?__draft=` **no servidor**, busca no pointer só o que o branch mudou em
relação à produção (`{ set, delete }`) e renderiza a página real com essas mudanças
sobre o conteúdo publicado, sem `/api/preview` e sem reescrever páginas. `?__draft=off` volta pro
conteúdo publicado. Quem decide se um request pode ver draft, e de onde o draft vem, é o
`@decocms/blocks` (`cms.draftPointer` / `cms.draftCookie`, cookie `__deco_draft`, `cms.forDraft`):

- **Hosts permitidos:** `preview.hosts` do bloco `CMS` (`.deco/blocks/CMS.json`, editável em
  Settings no site editor: os dois domínios da loja e `localhost`), limitado em código por
  `PREVIEW_HOST_CAP` em `src/server/deco-cms-adapter.ts`. Fora da lista, o request recebe o
  conteúdo publicado.
- **De onde o draft vem:** o SDK só busca um pointer cujo host está nos domínios de preview,
  a mesma regra do v7: por padrão `.decocms.com` (o Studio e seus previews) e os hosts de
  loopback (`localhost`, para um Studio local ou o stub do parity); qualquer outro host é
  recusado sem fetch. `DECO_PREVIEW_API_DOMAINS` (separado por vírgula) troca a lista: o
  adapter lê a env e passa `preview.draftHosts` (o SDK não lê env). Drafts não precisam de
  `DECO_SITE`/token.
- **Índice de páginas do draft.** O adapter indexa as páginas pelos nomes salvos, e o SDK
  entrega blocos, não nomes. Então o índice de um draft são as páginas da release relidas pelo
  client do draft (uma edição aparece, uma página removida some, os ids continuam os da release)
  mais as páginas que só o draft tem (criadas no branch), resolvidas pelo valor.
- **Páginas SSG.** O Next serve as páginas pelos runtimes compilados
  (`next/dist/compiled/next-server/pages.runtime.{dev,prod}.js`), cada um com sua cópia de
  `tryGetPreviewData`. `scripts/patch-next-preview-hook.cjs` (roda no `postinstall` e no `build`)
  adiciona nos dois uma chamada a `globalThis.__decoTryGetPreviewData`, e
  `src/server/deco-draft-next-patch.ts` registra esse hook: só um `?__draft=` ou cookie
  `__deco_draft` com um pointer válido liga o draft mode do Next (sem cache SSG,
  `Cache-Control: private, no-store`, `getStaticProps` por request) e o adapter resolve a página
  com `cms.forDraft(pointer)`. O script falha o install/build se o Next mudar o código onde o
  hook entra; revise-o ao atualizar FastStore/Next. Obs.: o Next marca `x-nextjs-cache: HIT`
  também em draft mode; o sinal de que o draft rodou é o `Cache-Control` privado.
- **Política do site: um draft que não carrega cai no conteúdo publicado** (com log), em vez do
  erro que a doc do v8 recomenda ("a failed draft is an error"). Assim um link de preview
  expirado mostra a página publicada, como no v7.
- **Senha (`*.vtex.app`).** O patch `@faststore+core+4.4.0+001+password-preview` libera a
  proteção por senha só para um `?__draft=` ou cookie `__deco_draft`
  com formato de pointer (`<host>/<path>@<version>`); `?__draft=off` ou lixo não passam.
