---
name: deco-to-faststore-migration
description: >-
    Migra a loja Lojas Torra de Deco (deco-sites/lojastorra-2) para este Fast
    Store: (1) portar componentes Preact → React preservando layout, com JSON
    Schema via SchemaObject, export …Schema em sections.ts, pastas da seção em
    NomeDoComponente.tsx quando fizer sentido; (2)
    extrair conteúdo CMS da pasta .deco, do dump público /live/release ou
    mockar em código até o preenchimento manual do CMS VTEX. Use em migração
    Deco → Fast Store, portar seções, Preact/React, mocks de CMS ou conteúdo
    .deco / release.
---

# Migração Deco → Fast Store (Lojas Torra)

**Origem:** repositório privado `deco-sites/lojastorra-2` — clone apenas via SSH: `git clone git@github.com:deco-sites/lojastorra-2.git`

**Ecossistema Deco (`apps`):** alguns componentes, loaders, matchers ou outros recursos referenciados pela loja podem estar implementados (ou compartilhados) no monorepo público [**deco-cx/apps**](https://github.com/deco-cx/apps), não só dentro de `lojastorra-2`. Quando o `__resolveType`, imports ou documentação apontarem para esse repositório, vale clonar localmente para inspecionar código e extrair o que for necessário à migração, por exemplo: `git clone git@github.com:deco-cx/apps.git` (SSH; HTTPS também funciona para esse repo público).

**Destino:** este monorepo (React / VTEX Fast Store).

**Fluxo de pacotes e scripts:** o repositório assume **[Bun](https://bun.sh)** (`bun install`, `bun run …`). Detalhes, lockfile VTEX (`yarn.lock` via `bunfig.toml`) e tabela de comandos estão no **`README.md`** na raiz.

---

## 1) Migrar componentes (Preact → React)

### Objetivo

Levar o código do componente da Deco (**Preact**) para este projeto (**React**), de modo que **a aparência e o layout permaneçam os mesmos** (mesma hierarquia DOM, classes, espaçamentos e comportamento visual).

### Modelo preferido: `SchemaObject` + registro em `sections.ts`

Sempre que fizer sentido (alinhado ao código atual, ex.: `Header` / `Banner`):

**`Section`:** seções de página (blocos completos como **Header** e **Footer**) devem envolver a marcação em **`<Section {...sectionProps}>`** (`src/components/ui/Section.tsx`), declarando **`sectionProps: SectionProps`** nas props do componente e **`sectionProps: SectionSchema`** no schema agregado exportado — o mesmo padrão de margens mobile/desktop no CMS.

1. Tipar as props do componente (`Props` / interfaces).
2. Exportar uma constante **`NomeDoBlocoSchema`** tipada como **`SchemaObject<Props>`** (`type: 'object'`, `properties`, `title`, etc.) — tipos utilitários em **`src/typings/types.d.ts`**.
3. Em **`cms/faststore/sections.ts`**, importar o schema e acrescentar **`{ name: 'NomeNoCMS', schema: NomeDoBlocoSchema }`** ao array exportado (cada entrada precisa de **`name`** e **`schema`**).
4. Rodar **`bun run gens`** para regerar só `cms/faststore/sections.json`, ou **`bun run sync`** quando também for necessário **`faststore cms-sync`** com a VTEX (ver `README.md`).

### Organização de arquivos: `NomeDoComponente.tsx`

Para **seções grandes** (referência atual: **`src/components/footer/`**), prefira **um arquivo PascalCase por componente** (`FooterBrandStrip.tsx`, `FooterMobileNav.tsx`, `HtmlContent.tsx`, etc.), cada um exportando o componente homônimo.

- **Subobjetos do CMS** (lista de links, bandeira de pagamento, etc.): no **mesmo arquivo** colocar a **interface** (ou type) e o **`SchemaObject`** correspondente com nome estável (ex.: `FooterLink` + `FooterLinkSchema` em `FooterLink.tsx`; `PaymentMethod` + `PaymentMethodSchema` em `PaymentMethod.tsx`).
- **Arquivo raiz da seção** (ex.: `Footer.tsx`): monta a UI importando os subcomponentes; define a **interface principal** das props da seção (ex.: `FooterProps`); exporta o **schema agregado** (ex.: `FooterSchema`) referenciando os subschemas importados; **reexporte tipos** só quando outro arquivo do monorepo precisar importá-los pelo caminho curto — mocks podem importar direto de `./Footer` ou do módulo do tipo.
- **`index.tsx` da pasta da seção** (`src/components/footer/index.tsx`, etc.): exportar apenas o necessário para o restante do app e para o CMS — em geral a **seção pública** (ex.: `Footer`) e o **`…Schema`** registrado em `sections.ts`. **Não** reexportar subcomponentes nem tipos internos da seção só por conveniência; quem precisar importa do arquivo onde estão definidos.
- **Helpers mínimos** usados só por um subcomponente (ex.: parse de dimensão para ícone) podem ficar **no mesmo arquivo** desse componente; extraia um util compartilhado só quando outro módulo precisar do mesmo código.

Seções menores ou blocos únicos podem permanecer em **um único arquivo**; use esta divisão quando o arquivo único dificultar leitura, review ou reuso.

### CMS Fast Store: `ui:widget` e ausência de `format`

No admin do Fast Store, **`properties` dos schemas JSON** aceitam apenas estes valores em **`widget['ui:widget']`**:

| Valor                   | Uso                                                                                                |
| ----------------------- | -------------------------------------------------------------------------------------------------- |
| **`checkboxes`**        | Opções em formulário (adequado a booleanos / flags quando o CMS mapeia assim).                     |
| **`image-uploader`**    | Upload de imagem a partir da máquina local.                                                        |
| **`date-time`**         | Data e hora com calendário.                                                                        |
| **`draftjs-rich-text`** | Texto rico (HTML/formatado) — equivalente natural ao conteúdo `HTMLWidget` / blocos ricos da Deco. |
| **`media-gallery`**     | Escolher ou enviar imagem/vídeo já na biblioteca de mídia (URLs geridas pelo VTEX).                |

**Não** declarar campo JSON Schema **`format`** (ex.: `format: 'RichText'`, `format: 'color'`): o CMS do Fast Store **não** usa `format`; controle de apresentação do campo é feito só via **`ui:widget`** quando houver widget compatível.

Quando nenhum dos cinco widgets se encaixar (ex.: string simples de URL, número, `enum` de string para escolha única), **omitir `widget`** e deixar o tipo (`string`, `number`, `boolean`, `enum`) definir o controle padrão do admin.

Tipos globais do projeto: **`FastStoreCmsWidget`** e **`StringType` / `BooleanType`** em **`src/typings/types.d.ts`** — manter alinhados a esta lista.

**JSDoc só da Deco** (ex.: `/** @titleBy label */` em cima de interfaces): **não** surtem efeito no admin do Fast Store VTEX. Ao portar, **remover** essas anotações; rótulos e textos de ajuda do CMS vêm dos campos **`title`** e **`description`** dentro do **`SchemaObject`**, não de comentários TypeScript.

### Props e contrato de dados

- A **interface de props pode ser alterada** (renomear campos, achatar objetos, tipos mais estritos) se isso simplificar o schema ou o uso no Fast Store.
- **Restrição:** o componente deve **continuar renderizando como na Deco** (paridade visual). Ajustes só de implementação, não de desenho da interface, salvo se o time decidir refino visual explícito.

### Fonte única de verdade: hooks e config já existentes

Antes de criar uma **nova prop** na seção e no **`SchemaObject`**, verificar se o dado **já está disponível** no projeto: hooks globais (ex.: **`useGlobalConfig`** para logo da loja, metas de frete, etc.), contextos do Fast Store, SDK, tema ou dados da sessão.

- **Não duplicar** o mesmo conceito em duas fontes (ex.: logo no CMS do Footer _e_ logo no Header / store global): isso **quebra consistência** e permite divergência entre blocos.
- Quando o dado existir num hook ou store **reutilizado pela loja**, **consumir** esse hook no componente e **omitir** a prop da interface da seção e do schema agregado — mantendo **uma única fonte de verdade** e alinhamento com o restante do código (ex.: footer usa o mesmo `logo` que o header via `useGlobalConfig`).

### Adaptações comuns Preact → React

| Tema                    | Orientação                                                                                                                                                                                                                                                   |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Imports                 | `preact`, `preact/hooks` → `react` (e `react-dom` quando necessário). Evitar dependências Preact-only.                                                                                                                                                       |
| JSX                     | Em React, usar `className` (não `class`). Garantir `key` em listas.                                                                                                                                                                                          |
| Tipos                   | `FunctionComponent` / props explícitas; alinhar ao padrão dos outros componentes em `src/components/`.                                                                                                                                                       |
| Export do componente    | **`export const Nome = (props: NomeProps) => { const { … } = props; … }`** — arrow com primeiro argumento `props` tipado; desestruturar dentro do corpo. **Não** usar `export function Nome` neste repo salvo pedido explícito do usuário para outro padrão. |
| Rotas / loaders (Fresh) | O componente migrado é só UI + props; lógica de rota fica nas páginas/overrides Fast Store, não copiar acoplamento Deno/Fresh para dentro do componente.                                                                                                     |
| Estado e efeitos        | Reescrever com APIs React (`useState`, `useEffect`, etc.) equivalentes aos hooks Preact.                                                                                                                                                                     |

### Checklist do componente

```
- [ ] Componentes: `export const Nome = (props: NomeProps) => { … }` (salvo outro padrão pedido explicitamente)
- [ ] Imports e JSX válidos para React
- [ ] Layout e estilos equivalentes à Deco (referência visual ou DOM)
- [ ] Seções de página: `<Section {...sectionProps}>` + `SectionSchema` no schema exportado
- [ ] Export …Schema (`SchemaObject`) alinhado às props: só widgets Fast Store (`checkboxes`, `image-uploader`, `date-time`, `draftjs-rich-text`, `media-gallery`) ou sem `widget`; sem `format`
- [ ] Entrada em cms/faststore/sections.ts (name + schema)
- [ ] Seções grandes: pastas com um `NomeDoComponente.tsx` por bloco de UI; tipos + subschemas colocados com o trecho que descrevem; raiz só orquestra + schema agregado
- [ ] Props/schema sem duplicar dados já cobertos por hooks globais / config (fonte única de verdade)
- [ ] bun run gens (local) e bun run sync quando for publicar schemas no CMS VTEX
```

---

## 2) Migrar conteúdo de CMS (pasta `.deco` → mocks em código)

### Onde está o conteúdo na Deco

No repositório Deco, o conteúdo que alimenta seções e componentes fica na pasta **`.deco`** na **raiz** do projeto (arquivos geridos pelo ecossistema Deco — não versionar cópia integral no Fast Store sem necessidade; **ler** do clone do `lojastorra-2` durante a migração).

### Dump público de “release” (site ao vivo)

A loja em produção expõe um **JSON único** com o grafo de blocos da Deco (páginas, seções nomeadas, redirects, loaders, etc.):

- **URL:** `https://www.lojastorra.com.br/live/release`
- **Acesso:** público, sem autenticação no HTTP.
- **Tamanho:** da ordem de **vários MB** (ex.: ~8 MB); o download pode levar alguns segundos — usar timeout generoso no cliente (`curl --max-time 120`, etc.).
- **Formato:** um único objeto JSON na raiz. Cada **chave de primeiro nível** é o nome de um bloco (ex.: `Header - 01`, `pages-%20Bermuda%20Masculina%20Plus%20Size-452752`, `1 - LP Tendências Outono/Inverno`).

**Como interpretar o arquivo (útil para migração de conteúdo):**

| Ideia                   | Detalhe                                                                                                                                                                                                                            |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`__resolveType`**     | Em geral é o **caminho do arquivo** da implementação no repo Deco (ex.: `site/sections/Footer/Footer.tsx`, `site/sections/v2/TorraBanner/BannerMosaic.ts`) — serve para localizar o componente-fonte em `deco-sites/lojastorra-2`. |
| **Referência por nome** | Muitas entradas são só `{"__resolveType": "Nome do bloco"}` (um único campo). O conteúdo real está na **chave de topo** com esse mesmo nome (ex.: `Header - 01` → props do header).                                                |
| **Páginas**             | Blocos com `__resolveType` `website/pages/Page.tsx` costumam ter `name`, `path`, `sections` (lista de seções da página).                                                                                                           |
| **Redirects**           | `website/loaders/redirect.ts` com `redirect: { from, to, type }` (ex.: `permanent`) — útil para espelhar regras no Fast Store / VTEX.                                                                                              |
| **Imagens e mídia**     | URLs frequentemente em `https://assets.decocache.com/lojastorra-2/<uuid>/...` — podem ser reutilizadas como referência de asset ou baixadas e realojadas conforme política do projeto.                                             |

**Extrair um bloco sem abrir o arquivo inteiro no editor:** baixar para arquivo local e usar `jq`/Python, por exemplo:

```bash
curl -sS -L --max-time 120 -o /tmp/torra-release.json "https://www.lojastorra.com.br/live/release"
jq '."Header - 01"' /tmp/torra-release.json   # ajustar o nome exato da chave
```

**Segurança (obrigatório):** o dump de `/live/release` pode incluir **segredos em texto claro** como chaves de topo (ex.: nomes no estilo de API keys / tokens de integração). **Não** commitar o JSON completo neste repositório, **não** colar o arquivo inteiro em issues/PRs/chats e **não** tratar o endpoint como “só conteúdo de marketing”. Para migração, copiar apenas **trechos** necessários (props de seção, textos, URLs públicas) para mocks ou documentação. Se o dump já vazou em algum canal, tratar como incidente de credenciais (rotação).

### Limitação

**Não existe** fluxo automático confiável para enviar esse conteúdo direto ao **CMS do Fast Store (VTEX)**. O caminho suportado nesta migração é **intermediário em código**.

### Estratégia: mockar em código

1. **Inspecionar** `.deco` no clone do `lojastorra-2` e/ou o **`/live/release`** (com os cuidados de segurança acima) e identificar blocos que correspondem a cada seção/componente (textos, imagens, listas, flags). O release ao vivo reflete o que está publicado no site; o `.deco` no git pode diferir em rascunhos.
2. **Extrair** os valores necessários para as props do componente React (ou para o formato que o schema definir).
3. **Definir mocks no código**, por exemplo:
    - constante exportada (`DEFAULT_*`, `mockSectionX`) em arquivo dedicado, ex. `*.mock.ts` ao lado do componente; ou
    - **valores default** nas props / no schema (`default` nos campos do schema), quando fizer sentido para o CMS.
4. **Usar esses mocks como fonte única** até o CMS VTEX estar preenchido: páginas ou seções passam as props a partir do mock (ou mesclam mock + CMS quando o projeto passar a ler só do CMS).
5. **Documentar** na [reference.md](reference.md) (ou comentário breve no mock) a correspondência **bloco `.deco` → arquivo de mock → nome da seção no CMS**, para o usuário replicar manualmente no admin depois.

### Depois do mock

Quando o usuário **preencher o CMS Fast Store** com os mesmos dados:

- Remover ou desativar o caminho “só mock” (deixar o componente consumir **apenas** dados vindos do CMS, conforme o padrão do starter).
- Manter o arquivo de mock opcionalmente como **referência** ou apagar se redundante.

### Checklist CMS

```
- [ ] Conteúdo relevante localizado em .deco no repo Deco e/ou em /live/release (sem versionar o JSON completo)
- [ ] Valores extraídos e espelhados em mocks/defaultProps alinhados ao schema
- [ ] reference.md atualizado para cópia manual no CMS VTEX
- [ ] Transição: desligar mock quando o CMS estiver populado
```

---

## Comandos úteis (este repositório)

Espelha o **`package.json`**; detalhes e demais scripts em **`README.md`**.

- **`bun run gens`** — só **`bun scripts/gens.ts`**: regera **`cms/faststore/sections.json`** a partir de **`cms/faststore/sections.ts`**. **Não** executa `faststore cms-sync`.
- **`bun run sync`** — **`bun run gens`** e, em seguida, **`faststore cms-sync`** (JSON atualizado + envio/sincronização com o CMS VTEX).
- **`bun run dev`** — desenvolvimento (Fast Store + Tailwind em watch).
- **`bun run icons`** — após alterar SVGs em **`icons/`**, regera sprite e tipos.

Para **somente** `faststore cms-sync` sem passar pelo script `sync`, use o CLI instalado pelo projeto (ex.: **`npx faststore cms-sync`** na raiz), conforme o `README.md`.
