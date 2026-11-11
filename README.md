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

## Deco CMS (Blocks v8)

O conteúdo das páginas vem do **release publicado** do site do Studio, lido em tempo de execução do
CDN de entrega (`https://delivery.decocms.com/sites/<site>/`): `createCMS({ blocks, site })` no
runtime empacotado (`src/server/vendor/deco-cms.cjs`, gerado por `scripts/deco/build-runtime.ts` a
partir do `@decocms/blocks` publicado). Nada de `.deco/blocks` vai no bundle: uma publicação no
Studio entra no ar sem deploy: o SDK confere o `latest.json` a cada minuto, e as páginas do CMS são ISR
(`experimental.revalidate: 600` no `discovery.config.js`, estendido pelo patch
`patches/@faststore+core+4.10.2+002+cms-revalidate.patch` às páginas que o FastStore deixava estáticas). O nome do site está em
`src/server/deco-cms-options.ts` (`DECO_CMS_SITE`; `DECO_SITE` sobrescreve).

O FastStore é dono do app Next, então a integração é cola do próprio site:
`src/server/deco-cms-adapter.ts` faz o client do Content Platform (`@vtex/client-cp`) responder a
partir do release, no formato de seções do FastStore (`{ $componentKey, data, name }`).

- **Block map** `.deco/index.ts`: cada bloco registrado com o nome de tipo v7 que o conteúdo salvo
  usa (`site/sections/X.tsx`, `website/pages/Page.tsx`); nunca renomeie um tipo. Uma seção nova são
  três edições: o tipo em `src/sections/`, a entrada no block map e o registro em
  `src/components/index.tsx`. Depois, `deco schema` (escreve o `.deco/schema.gen.json` commitado,
  com `"blocksMajor": 8`) e reinicie o dev. O Studio só desenha os formulários do schema que
  recebeu: `.github/workflows/deco-schema-push.yml` roda `deco schema push` a cada push na `main`
  (precisa do secret `DECO_TOKEN`; sem ele o job avisa e passa).
- **O que uma requisição lê**: o índice (`latest.json`, uma vez por processo e por revisão), a página
  pedida (pelo caminho, a partir do índice) e só os blocos que ela referencia, mais os blocos de
  configuração com nome: `site` (as `globalSections`) e `Redirects`. Nunca `list()`, nunca todos os
  blocos (`scripts/deco/deco-cms-adapter.test.ts` mede isso).
- **`.deco/blocks`** é o conteúdo a publicar, e o que o `deco check` valida enquanto `DECO_SITE` não
  está definido (com `DECO_SITE`, ele confere o release em produção). O `prebuild` roda
  `deco schema` e mostra o resultado do `deco check` sem parar o build: as páginas leem o release,
  não esta pasta, e o editor v7 ainda pode commitar nela até os editores passarem para o Studio.
  Antes de publicar a pasta, `yarn deco:check` precisa passar (0 erros; ele também recusa blocos
  cujos nomes só diferem por maiúsculas/minúsculas). Atenção: com um site configurado (`DECO_SITE`
  ou `.env`) o `deco check` confere o release em produção, não a pasta. Para publicar:
  `deco push --draft=<nome>`, `deco check --draft=<nome>` até 0 erros, e `deco publish`. Um PR que
  muda Props ou o block map deve rodar `DECO_SITE=faststoretorra deco check` (o release no ar contra
  o schema novo) quando o site tiver release.
- **Redirects**: o bloco `Redirects` do release (`src/server/deco-redirects.ts`, via
  `client.redirects()` + `matchRoute` do SDK), lido uma vez por revisão e consultado pelo matcher do
  FastStore (`src/redirects/index.ts`) antes do redirect-evaluate da VTEX. A planilha antiga
  (`.deco/redirects.csv`) foi incorporada a ele (`scripts/deco/fold-redirects-csv.ts`) e não é mais
  lida. Os redirects do `discovery.config.js` (planilha publicada do Google) continuam no Next.
- **Studio**: o `StudioBridge` do `@decocms/nextjs` (`src/components/deco/studio-bridge.tsx`) entra
  nas seções globais de toda página, e cada seção marca seu elemento raiz com `data-manifest-key`
  (`src/components/deco/studio-marker.tsx`), que é como o editor do Studio encontra as seções.

### Preview de draft (`?__draft=`)

O Studio abre a página com `?__draft=<pointer>` (e depois o cookie `__deco_draft`). O store não pode
ter proxy próprio, mas o `@faststore/core` tem um (`src/proxy.ts`: senha e locales), que o Next 16
roda no runtime Node.js. O patch `patches/@faststore+core+4.10.2+003+deco-draft-proxy.patch` faz esse
proxy perguntar a `src/server/deco-draft-proxy.ts` sobre cada requisição e encaminhar a resposta com
`NextResponse.next({ request: { headers } })`: o Draft Mode do Next liga **só na requisição
encaminhada** (remove os cookies de preview que o cliente mandou e acrescenta `__prerender_bypass`
deste build, mais o ponteiro do draft como `__next_preview_data` assinado; nunca grava esses cookies na
resposta). Quem decide é o SDK (`cms.draftPointer` / `cms.draftCookie`), sobre os hosts de preview do
release e os de `PREVIEW_HOSTS`:

- nunca em produção (`www.lojastorra.com.br`, também quando chega via `torrafaststore.vtex.app` com
  `X-Forwarded-Host`), e nunca enquanto o processo não tem o índice do release;
- só drafts deste site do Studio (`/sites/<site>/drafts/…`, sem segmentos `.`/`..`) ou um id de
  revisão do seu release (`?__draft=<revisão>`, lido da pasta `revisions/` do próprio site);
- o host que vale é o `Host` cru da requisição; `X-Forwarded-Host` só pode recusar;
- toda requisição roteada só por nomes `*.vtex.app` (`torrafaststore.vtex.app`, previews do WebOps)
  renderiza sem cache do ISR, com ou sem draft, para quem edita ver o release atual (o FastStore
  mostra ali a etiqueta "Preview" e não aplica o `applySearchState` da PLP);
- resposta com draft: `private, no-store` e `X-Robots-Tag: noindex`; `?__draft=off` encerra.
- só páginas e `/_next/data` recebem os cookies de preview do Next (nunca `/api/*` nem os rewrites
  externos do `discovery.config.js`), e o `/api/preview` do FastStore (preview do Content Platform)
  responde 404: ele assinava esses cookies para qualquer visitante.

`scripts/deco/deco-draft-proxy.test.ts` prova isso num `next build` + `next start` reais. Os redirects
de um draft não entram no preview (o matcher lê sempre o release).

| Env                          | Efeito                                                                                                                             |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `DECO_SITE`                  | Opcional: o site do Studio (padrão em `src/server/deco-cms-options.ts`). O `deco` CLI também lê.                                   |
| `DECO_TELEMETRY_TOKEN`       | Segredo opcional: envia a telemetria do CMS para o Studio (sem ele, nada é enviado).                                               |
| `DECO_PREVIEW_API_DOMAINS`   | Opcional: troca os domínios de onde um draft pode ser lido (padrão `.decocms.com` e local).                                        |
| `DECO_ALLOWED_PREVIEW_HOSTS` | Opcional, como no v7: `none` desliga todo preview (draft e o sem-cache dos `*.vtex.app`); outros nomes (vírgula) também previewam. |

### Rodar com o conteúdo local (antes de publicar)

`scripts/deco/delivery-fixture.ts` serve `.deco/blocks` no formato do CDN, e
`scripts/deco/local-delivery-preload.cjs` aponta o SDK para ele (só QA local e testes; nunca num
deploy):

```bash
bun scripts/deco/delivery-fixture.ts --port 4102 &
DECO_LOCAL_DELIVERY_ORIGIN=http://127.0.0.1:4102 \
NODE_OPTIONS="--require $PWD/scripts/deco/local-delivery-preload.cjs" yarn start
```
