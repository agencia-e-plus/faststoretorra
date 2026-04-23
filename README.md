# Lojas Torra — VTEX FastStore

Loja headless **Lojas Torra** com **[VTEX FastStore](https://developers.vtex.com/docs/guides/faststore/)**: **Next.js** e **React**, CLI `@faststore/cli`, estilos com **Tailwind CSS** e conteúdo configurável no admin VTEX via **JSON Schema** (`sections.json`).

- **Frontend**: componentes React e CSS gerado a partir de `tailwind.css`.
- **CMS**: seções descritas por schemas nos componentes; o arquivo `cms/faststore/sections.json` é gerado para o fluxo FastStore.
- **Ícones**: SVGs em `icons/` viram sprite em `public/sprites.svg` e tipos em `src/components/ui/IconTypes.ts`.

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

Na raiz do repositório:

| Comando                   | Descrição                                                                            |
| ------------------------- | ------------------------------------------------------------------------------------ |
| `bun run dev`             | FastStore em desenvolvimento **e** watcher do Tailwind (`concurrently`). Uso diário. |
| `bun run start:faststore` | Só `faststore dev` (sem Tailwind em watch).                                          |
| `bun run start:tailwind`  | Só Tailwind: entrada `tailwind.css`, saída `src/styles.generated.css`.               |
| `bun run build`           | Build de produção (`faststore build`).                                               |
| `bun run start`           | Servidor após build (`faststore start`).                                             |
| `bun run test`            | Testes (`faststore test`).                                                           |

Fluxo típico: **`bun run dev`** e abrir a URL que o CLI mostrar no terminal.

---

## Geração de ícones

1. Coloque ou edite arquivos **`.svg`** na pasta **`icons/`** na raiz (não em `public/`). O nome do arquivo sem `.svg` vira o **id** do símbolo (ex.: `ArrowLeft.svg` → `ArrowLeft`).
2. Execute:

```bash
bun run icons
```

O script `scripts/generate-icons.ts`:

- Lê os `.svg` em `icons/`, monta `<symbol id="…">` e grava **`public/sprites.svg`**.
- Gera **`src/components/ui/IconTypes.ts`** (`icons` + tipo `AvailableIcons`).

Cada SVG deve ser um documento `<svg>…</svg>` válido; a abertura vira `<symbol id="NomeDoArquivo">`.

---

## `sections.json` e `cms-sync`

| Arquivo                       | Papel                                                 |
| ----------------------------- | ----------------------------------------------------- |
| `cms/faststore/sections.json` | Gerado — não editar na mão em rotina.                 |
| `cms/faststore/sections.ts`   | Fonte: lista seções e o componente React de cada uma. |

Regenerar o JSON e sincronizar o CMS:

```bash
bun run gens
```

Isso roda `bun scripts/gens.ts` (lê `component.schema` de cada seção em `sections.ts`, grava `sections.json`) e em seguida `faststore cms-sync`.

Só sincronizar CMS, sem regerar o JSON:

```bash
bun run sync
```

---

## Schemas nos componentes (para o CMS ler)

1. **`SchemaDrivenComponent`** (`src/typings/types.d.ts`): o componente expõe **`schema`** além das props.
2. Anexe **`SeuComponente.schema`** com JSON Schema (`type`, `properties`, `title`, etc.) alinhado às props.
3. Registre em **`cms/faststore/sections.ts`**: `{ name: "NomeDaSecao", component: SeuComponente }`.
4. Rode **`bun run gens`**.

O gerador exige `component.schema`; caso contrário falha com erro explícito.

### Resumo

| Passo | Ação                                                               |
| ----- | ------------------------------------------------------------------ |
| 1     | `SchemaDrivenComponent<Props>` + `Componente.schema`               |
| 2     | Reutilizar schemas de filhos nas `properties` quando fizer sentido |
| 3     | Entrada em `cms/faststore/sections.ts`                             |
| 4     | `bun run gens`                                                     |

---

## Exemplo: Immer + schema derivado do `Banner` (`AlertCarousel`)

Em `src/components/header/alert-carousel/index.tsx`, o schema dos itens reaproveita **`Banner.schema`**, removendo `width` e `height` de `image` (dimensões vêm da config mobile/desktop).

```ts
import { produce } from 'immer';

const BannerSchema = produce(Banner.schema, (draft) => {
	delete draft.properties.image?.properties?.width;
	delete draft.properties.image?.properties?.height;
});

AlertCarousel.schema = {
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
					items: BannerSchema,
				},
			},
		},
		desktop: {
			/* mesma ideia para desktop */
		},
	},
};
```

O **`produce`** do [Immer](https://immerjs.github.io/immer/) evita clonar manualmente o schema inteiro só para remover duas chaves.

---

## Referência rápida

| Objetivo                         | Comando         |
| -------------------------------- | --------------- |
| Desenvolvimento (app + Tailwind) | `bun run dev`   |
| Sprite + tipos de ícones         | `bun run icons` |
| `sections.json` + CMS sync       | `bun run gens`  |
| Só CMS sync                      | `bun run sync`  |
| Build                            | `bun run build` |
