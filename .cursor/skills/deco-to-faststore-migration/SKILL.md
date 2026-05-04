---
name: deco-to-faststore-migration
description: >-
    Migra a loja Lojas Torra de Deco (deco-sites/lojastorra-2) para este Fast
    Store migrando **seções** (blocos de página editáveis no CMS), não
    “qualquer componente”: portar cada seção Preact → React com paridade
    visual, SchemaObject, sections.ts espelhando src/components/index.tsx
    (name = chave do index, sem .tsx), export …Schema em sections.ts e
    organização em arquivos quando a seção for grande; extrair conteúdo de
    .deco,
    /live/release ou mocks até o CMS VTEX. Use em migração Deco → Fast Store
    quando o escopo for **seções** de página, schemas CMS, Preact/React e
    conteúdo .deco / release.
---

# Migração Deco → Fast Store (Lojas Torra)

**Origem:** repositório privado `deco-sites/lojastorra-2` — clone apenas via SSH: `git clone git@github.com:deco-sites/lojastorra-2.git`

**Ecossistema Deco (`apps`):** alguns recursos referenciados pela loja (implementações compartilhadas, loaders, matchers) podem estar no monorepo público [**deco-cx/apps**](https://github.com/deco-cx/apps), não só em `lojastorra-2`. Quando `__resolveType`, imports ou docs apontarem para lá, vale clonar para inspecionar: `git clone git@github.com:deco-cx/apps.git` (SSH; HTTPS também funciona).

**Destino:** este monorepo (React / VTEX Fast Store).

**Fluxo de pacotes e scripts:** o repositório assume **[Bun](https://bun.sh)** (`bun install`, `bun run …`). Detalhes no **`README.md`** na raiz.

---

## O que é (e o que não é) migração nesta skill

### Unidade de trabalho: **seção**

No Fast Store, o que entra no CMS e compõe páginas como bloco nomeado é uma **seção**: um módulo com **schema** registrado em **`cms/faststore/sections.ts`** e consumido pelo starter. **Só isso** é o alvo formal da migração descrita aqui.

**Contrato com o app:** as entradas de **`cms/faststore/sections.ts`** devem ser um **espelho** das seções exportadas no default export de **`src/components/index.tsx`**: o mesmo conjunto de seções (nada registrado no CMS que não exista como chave em `index.tsx`, e vice-versa para seções de página), na mesma intenção de cobertura. O campo **`name`** de cada item em **`sections.ts`** deve ser **exatamente** o identificador usado em **`index.tsx`** — a chave do objeto (nome do componente / módulo, **sem** `.tsx`), tipicamente **PascalCase** igual ao arquivo raiz da seção. **Não** usar rótulos traduzidos, aliases ou nomes “amigáveis” diferentes da chave em `index.tsx` em `sections.ts`; o identificador técnico da seção é o **`name`** / chave do componente. Rótulos legíveis em **português** para editores ficam nos **`title`** dos **campos** dentro de `properties` (subschemas), não no identificador da seção.

**Título da seção no CMS:** no schema **raiz** exportado como seção (`…Schema` referenciado em `sections.ts`), o campo **`title`** é uma **string literal** fixa: **label em inglês** alinhada ao identificador da seção (chave em **`index.tsx`** / **`name`** em **`sections.ts`**), com **palavras separadas por espaço** quando o nome for composto em PascalCase — ex.: `GlobalConfig` → `title: 'Global Config - Lojas Torra'`, `BannerSlider` → `'Banner Slider - Lojas Torra'`; nomes de uma palavra (`Header`, `Footer`, `Benefits`) → `'Header - Lojas Torra'`, etc. **Não** gerar esse valor em tempo de execução (sem helper, concatenação ou função que monte o título a partir do nome da seção); **não** derivar em `scripts/gens.ts`. Quem altera o schema **escreve** o literal seguindo a regra (humano ou agente de IA na edição do código). **Subschemas** não usam esse formato no `title` raiz — só o objeto da seção; dentro de `properties`, `title` segue clareza para o CMS (ex.: PT-BR).

- **Migrar** = trazer **uma seção da Deco** (bloco de página com props vindas do ecossistema Deco/CMS) para **uma seção Fast Store** equivalente: React, `SchemaObject`, registro em `sections.ts`, conteúdo via CMS ou mocks até o preenchimento na VTEX.
- **Dentro** de uma seção você implementa UI com quantos **submódulos** fizer sentido (arquivos `.tsx`, tipos, subschemas) — isso é **detalhe de implementação** da seção, não “outra migração” no sentido desta skill.

### O que **não** entra como migração de seção

**Nem todo arquivo ou componente da Deco vira uma seção migrada.** Não migrar “por migrar” peças que não são blocos de página editáveis no modelo Fast Store.

| Situação na Deco                                                                               | Nesta migração                                                                                                                                                  |
| ---------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Seção de página (`site/sections/…` usada na árvore da página / release)                        | **Sim** — candidata a seção Fast Store + schema + CMS.                                                                                                          |
| Componente só **interno** (atom usado por várias seções, sem ser bloco próprio no CMS destino) | **Não** como entrega isolada: incorporar **dentro** da seção que precisa dele, ou reutilizar equivalente já existente no monorepo (`src/components/ui/`, etc.). |
| Loaders, Fresh/Deno, matchers, lógica de rota                                                  | **Não** portados como “seção”: reencaixar no modelo de **páginas / dados** do Fast Store (hooks, SDK, overrides), fora do escopo de “uma seção = um schema”.    |
| Widget Deco sem contraparte de seção no Fast Store                                             | Avaliar com o time: pode virar parte de uma seção existente, hook global, ou ficar de fora até haver requisito de produto.                                      |

Se algo na Deco **não** mapeia para **uma entrada** em `sections.ts` + experiência de edição no CMS, **não** trate como item de migração autônomo nesta skill — integre onde couber ou deixe explícito que está fora do escopo de seções.

---

## 1) Migrar uma **seção** (Preact → React)

### Objetivo

Levar o **bloco de página** da Deco (**Preact**) para este projeto (**React**) como **seção Fast Store**, preservando **aparência e layout** (hierarquia DOM, classes, espaçamentos, comportamento visual). O contrato público da entrega é: **seção + schema + registro no CMS**; o restante é organização interna do código.

### Modelo preferido: `SchemaObject` + registro em `sections.ts`

Alinhado ao código atual (ex.: `Header`, `Banner`, `Footer`):

**Envelope de página:** seções que ocupam um bloco completo (header, footer, faixa promocional, etc.) devem, quando o projeto já usar o padrão, envolver a marcação em **`<Section {...sectionProps}>`** (`src/components/ui/Section.tsx`), com **`sectionProps: SectionProps`** nas props e **`sectionProps: SectionSchema`** no schema agregado exportado — margens mobile/desktop editáveis no CMS.

1. Tipar as props da seção (`Props` / interfaces).
2. Exportar **`NomeDaSecaoSchema`** como **`SchemaObject<Props>`** (`type: 'object'`, `properties`, `title`, …) — utilitários em **`src/typings/types.d.ts`**. No **`title`** raiz da seção, definir **literal** `'{Label em inglês} - Lojas Torra'` conforme a regra acima (sem função utilitária nem montagem em runtime). Subschemas continuam com `title` próprio por campo.
3. Em **`src/components/index.tsx`**, importar a seção e acrescentá-la ao **default export** com chave **`NomeDaSecao`** (mesmo identificador que o componente exportado, **sem** `.tsx`).
4. Em **`cms/faststore/sections.ts`**, importar o schema e acrescentar **`{ name: 'NomeDaSecao', schema: NomeDaSecaoSchema }`**, com **`name`** **idêntico** à chave do passo 3 — espelho 1:1 com as chaves do `index.tsx` (ex.: `Benefits` / `BenefitsSchema`, não rótulo traduzido).
5. Rodar **`bun run gens`** para regerar `cms/faststore/sections.json`, ou **`bun run sync`** quando também for necessário **`faststore cms-sync`** (ver `README.md`).

### Organização de arquivos da seção

Para **seções grandes** (referência: **`src/components/footer/`**), prefira **um arquivo PascalCase por trecho de UI** (`FooterBrandStrip.tsx`, `FooterMobileNav.tsx`, `HtmlContent.tsx`, …), cada um exportando o subcomponente homônimo.

- **Subobjetos do CMS** (lista de links, meio de pagamento, etc.): no **mesmo arquivo**, interface (ou type) + **`SchemaObject`** estável (ex.: `FooterLink` + `FooterLinkSchema` em `FooterLink.tsx`).
- **Arquivo raiz da seção** (ex.: `Footer.tsx`): monta a UI; define **`FooterProps`**; exporta **`FooterSchema`** agregando subschemas; reexporte tipos só se outro módulo precisar do caminho curto.
- **`index.tsx`** da pasta da seção: ver subseção obrigatória abaixo (**contrato igual ao Header**).
- **Helpers** usados por um único arquivo podem ficar **nele**; extraia util compartilhado só quando outro módulo precisar.

### `index.tsx` da seção (entrada — contrato fixo)

O arquivo **`src/components/<NomeDaSecao>/index.tsx`** deve ser um **wrapper fino**: só encaminha **as props vindas do CMS / da página** para o componente de implementação. Nada além do descrito a seguir entra neste arquivo.

1. **Importar** de `./NomeDaSecao` (ou `./Header`, etc.): o tipo **`NomeDaSecaoProps`** e o componente de implementação com **alias** (ex.: `Header as HeaderComponent`).
2. **Exportar o componente público** da seção (ex.: `export const Header = (props: HeaderProps) => …`) retornando **`<NomeDaSecaoComponente {...props} />`**. O **preview e valores iniciais** vêm do schema (campo **`default`** no objeto raiz — ver abaixo), **não** de espalhar mock no `index.tsx`.
3. **Reexportar somente** o schema: **`export { NomeDaSecaoSchema } from './NomeDaSecao'`** (ou caminho equivalente ao arquivo que define o schema).
4. **Proibido** neste `index.tsx`: import ou uso de `*Mock` / `*_MOCK` para substituir props; reexport de tipos (`export type …`), subcomponentes, helpers ou qualquer outro export. Quem precisar de tipos ou peças internas importa direto de **`NomeDaSecao.tsx`** ou dos arquivos da pasta.

### Mock e **`default` no schema raiz**

- Mantenha **`./nomeDaSecao.mock.ts`** (ou nome equivalente) com a constante exportada (**`NOME_DA_SECAO_MOCK`**, etc.) espelhando conteúdo Deco / release para desenvolvimento e documentação.
- No **`NomeDaSecaoSchema`** (`SchemaObject<NomeDaSecaoProps>`, `type: 'object'`), defina **`default: NOME_DA_SECAO_MOCK`** no **objeto raiz** da seção (mesmo objeto que o mock), para o CMS / formulários exibirem valores iniciais alinhados ao preview local.
- **Import do mock** fica no **arquivo onde o schema é definido** (ex.: `Header.tsx`, `Benefits.tsx`), não no `index.tsx` — evita duplicar a “fonte de verdade” do preview e mantém o wrapper só com `…props`.

Seções antigas que ainda espalham mock no `index.tsx` ou omitam **`default`** no schema raiz devem **convergir** a este padrão quando forem tocadas.

Seções menores podem ficar em **um único arquivo**; divida quando melhorar leitura, review ou reuso **dentro** da mesma seção.

### CMS Fast Store: `ui:widget` e ausência de `format`

No admin, **`properties`** aceitam apenas estes valores em **`widget['ui:widget']`**:

| Valor                   | Uso                                                                     |
| ----------------------- | ----------------------------------------------------------------------- |
| **`checkboxes`**        | Opções em formulário (booleanos / flags quando o CMS mapeia assim).     |
| **`image-uploader`**    | Upload de imagem local.                                                 |
| **`date-time`**         | Data e hora com calendário.                                             |
| **`draftjs-rich-text`** | Texto rico — equivalente natural a `HTMLWidget` / blocos ricos da Deco. |
| **`media-gallery`**     | Mídia da biblioteca VTEX (URLs geridas).                                |

**Não** usar **`format`** no JSON Schema (`format: 'RichText'`, etc.): o CMS Fast Store **não** depende disso; use **`ui:widget`** quando houver widget compatível.

Quando nenhum widget se encaixar, **omitir `widget`** e deixar `string` / `number` / `boolean` / `enum` definirem o controle padrão.

Tipos globais: **`FastStoreCmsWidget`**, **`StringType`**, **`BooleanType`** em **`src/typings/types.d.ts`** — manter alinhados a esta lista.

**JSDoc só da Deco** (`/** @titleBy label */`, etc.): **remover** ao portar; rótulos vêm de **`title`** / **`description`** no **`SchemaObject`**.

### Props e contrato de dados

- A **interface da seção pode evoluir** (renomear, achatar, tipos mais estritos) se simplificar schema ou uso no Fast Store.
- **Restrição de produto:** a seção deve **continuar parecendo a Deco** (paridade visual), salvo refinamento explícito do time.

### Fonte única de verdade: hooks e config

Antes de criar **nova prop** na seção, verificar se o dado **já existe** no projeto: **`useGlobalConfig`**, contextos Fast Store, SDK, tema, sessão.

- **Não duplicar** o mesmo conceito no CMS da seção **e** em config global (ex.: logo no Footer e no Header com fontes diferentes).
- Se o dado vier de hook/store global, **consumir** no código da seção e **omitir** prop + campo no schema agregado.

### Adaptações comuns Preact → React (código da seção)

| Tema                    | Orientação                                                                                                                                                                             |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Imports                 | `preact`, `preact/hooks` → `react` (e `react-dom` quando necessário).                                                                                                                  |
| JSX                     | `className` (não `class`); `key` em listas.                                                                                                                                            |
| Tipos                   | Alinhar ao padrão de `src/components/`.                                                                                                                                                |
| Export do componente    | **`export const NomeDaSecao = (props: NomeDaSecaoProps) => { … }`** — arrow, `props` tipado, desestruturar no corpo. **Não** usar `export function` neste repo salvo pedido explícito. |
| Rotas / loaders (Fresh) | A seção migrada é **UI + props**; roteamento e dados de página ficam no modelo Fast Store, não copiar acoplamento Deno/Fresh para dentro da seção.                                     |
| Estado e efeitos        | `useState`, `useEffect`, etc., equivalentes aos hooks Preact.                                                                                                                          |

### Checklist da **seção**

```
- [ ] Escopo confirmado: isto é uma seção de página (registrável no CMS), não só um componente interno solto
- [ ] Componente da seção: `export const NomeDaSecao = (props: …Props) => { … }` (salvo outro padrão pedido)
- [ ] Imports e JSX válidos para React
- [ ] Layout e estilos equivalentes à Deco
- [ ] Onde o projeto usar: `<Section {...sectionProps}>` + `SectionSchema` no schema exportado
- [ ] Export …Schema (`SchemaObject`): só widgets Fast Store listados ou sem `widget`; sem `format`; **`title` raiz** = string literal `'{Label inglesa} - Lojas Torra'` (PascalCase → palavras com espaço; sufixo fixo; sem helper/runtime; não em subschemas)
- [ ] Seção no default export de `src/components/index.tsx` (chave = nome do componente, sem `.tsx`)
- [ ] Entrada em `cms/faststore/sections.ts` (name + schema): mesmas seções que em `index.tsx`; `name` idêntico à chave em `index.tsx`
- [ ] Seção grande: pasta com um `.tsx` por trecho de UI; tipos + subschemas junto do trecho; raiz orquestra + schema agregado
- [ ] `index.tsx` da pasta: só imports + wrapper **`{...props}`** + reexport do `…Schema`; **sem** mock no wrapper; **`default: …MOCK`** no schema raiz (mock importado no arquivo do schema)
- [ ] Props/schema sem duplicar dados já cobertos por hooks globais / config
- [ ] bun run gens (local) e bun run sync quando for publicar schemas no CMS VTEX
```

---

## 2) Migrar **conteúdo** de CMS para a seção (`.deco` → mocks em código)

### Onde está o conteúdo na Deco

No clone Deco, conteúdo que alimenta **seções** fica em **`.deco`** na raiz (gerido pelo ecossistema Deco — não versionar cópia integral no Fast Store; **ler** do clone durante o trabalho).

### Dump público de “release” (site ao vivo)

JSON único com o grafo de blocos (páginas, **seções** nomeadas, redirects, loaders, …):

- **URL:** `https://www.lojastorra.com.br/live/release`
- **Acesso:** público; arquivo **grande** (vários MB) — timeout generoso (`curl --max-time 120`, etc.).
- **Formato:** chaves de primeiro nível = nomes de blocos (ex.: `Header - 01`, páginas com `%20` no nome).

**Interpretação útil:**

| Ideia                   | Detalhe                                                                                                                                    |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| **`__resolveType`**     | Em geral **caminho do arquivo** da implementação (ex.: `site/sections/Footer/Footer.tsx`) — localizar a **seção-fonte** em `lojastorra-2`. |
| **Referência por nome** | Entradas `{"__resolveType": "Nome do bloco"}` apontam para a chave de topo com o mesmo nome (props da seção).                              |
| **Páginas**             | `website/pages/Page.tsx`: `name`, `path`, `sections` (lista de seções).                                                                    |
| **Redirects**           | `website/loaders/redirect.ts` — espelhar no Fast Store / VTEX se necessário (não é “seção”, mas dado de migração do site).                 |
| **Mídia**               | URLs `https://assets.decocache.com/lojastorra-2/...` — referência ou realojar conforme política do projeto.                                |

**Extrair um bloco:**

```bash
curl -sS -L --max-time 120 -o /tmp/torra-release.json "https://www.lojastorra.com.br/live/release"
jq '."Header - 01"' /tmp/torra-release.json   # ajustar o nome exato da chave
```

**Segurança:** o dump pode conter **segredos** em chaves/valores. **Não** commitar o JSON completo, **não** colar o arquivo inteiro em issues/PRs/chats. Copiar só **trechos** (props da seção, textos, URLs públicas) para mocks ou docs. Credenciais expostas = tratar como incidente (rotação).

### Limitação

Não há pipeline automático confiável **release → CMS VTEX**. Caminho suportado: **mocks / defaults em código** + preenchimento manual depois.

### Estratégia: mockar em código

1. **Inspecionar** `.deco` e/ou **`/live/release`** (com cuidado de segurança) e mapear blocos à **seção** Fast Store alvo.
2. **Extrair** valores para as props (ou formato que o schema definir).
3. **Mocks**, por exemplo: constante (`DEFAULT_*`, `NOME_SECAO_MOCK`) em `*.mock.ts`; no **schema raiz** da seção, **`default: NOME_SECAO_MOCK`** (objeto completo). Campos individuais podem ter **`default`** próprio quando fizer sentido.
4. O **`index.tsx`** da seção **não** substitui props pelo mock — só repassa **`{...props}`**; o mock vive no schema + arquivo `*.mock.ts`.
5. **Fonte única** até o CMS VTEX estar preenchido; depois consumir **só** dados do CMS, conforme o padrão do starter.
6. **Documentar** em [reference.md](reference.md) (ou comentário no mock): **bloco `.deco` → mock → nome da seção no CMS**.

### Depois do mock

Quando o CMS estiver populado: remover caminho “só mock” se aplicável; manter mock + **`default`** do schema como **referência** / fallback de preview conforme política do time.

### Checklist de conteúdo (por seção)

```
- [ ] Blocos relevantes localizados em .deco e/ou release (sem versionar JSON completo)
- [ ] Valores espelhados em mocks/defaults alinhados ao schema da seção
- [ ] reference.md (ou equivalente) para cópia manual no CMS VTEX
- [ ] Transição: desligar mock quando o CMS estiver populado
```

---

## Comandos úteis (este repositório)

- **`bun run gens`** — regera **`cms/faststore/sections.json`** a partir de **`cms/faststore/sections.ts`** (não roda `faststore cms-sync`).
- **`bun run sync`** — `gens` + **`faststore cms-sync`**.
- **`bun run dev`** — desenvolvimento.
- **`bun run icons`** — após alterar SVGs em **`icons/`**.

Para só `faststore cms-sync`, usar o CLI do projeto (ex.: **`npx faststore cms-sync`** na raiz), conforme `README.md`.
