---
name: deco-to-faststore-migration
description: >-
    Migra a loja Lojas Torra de Deco (deco-sites/lojastorra-2) para este Fast
    Store: (1) portar componentes Preact → React preservando layout, com JSON
    Schema via SchemaObject e export …Schema registrado em sections.ts; (2)
    extrair conteúdo CMS da pasta .deco e mockar em código até o preenchimento
    manual do CMS VTEX. Use em migração Deco → Fast Store, portar seções,
    Preact/React, mocks de CMS ou conteúdo .deco.
---

# Migração Deco → Fast Store (Lojas Torra)

**Origem:** repositório privado `deco-sites/lojastorra-2` — clone apenas via SSH: `git clone git@github.com:deco-sites/lojastorra-2.git`

**Destino:** este monorepo (React / VTEX Fast Store).

**Fluxo de pacotes e scripts:** o repositório assume **[Bun](https://bun.sh)** (`bun install`, `bun run …`). Detalhes, lockfile VTEX (`yarn.lock` via `bunfig.toml`) e tabela de comandos estão no **`README.md`** na raiz.

---

## 1) Migrar componentes (Preact → React)

### Objetivo

Levar o código do componente da Deco (**Preact**) para este projeto (**React**), de modo que **a aparência e o layout permaneçam os mesmos** (mesma hierarquia DOM, classes, espaçamentos e comportamento visual).

### Modelo preferido: `SchemaObject` + registro em `sections.ts`

Sempre que fizer sentido (alinhado ao código atual, ex.: `Header` / `Banner`):

1. Tipar as props do componente (`Props` / interfaces).
2. Exportar uma constante **`NomeDoBlocoSchema`** tipada como **`SchemaObject<Props>`** (`type: 'object'`, `properties`, `title`, etc.) — tipos utilitários em **`src/typings/types.d.ts`**.
3. Em **`cms/faststore/sections.ts`**, importar o schema e acrescentar **`{ name: 'NomeNoCMS', schema: NomeDoBlocoSchema }`** ao array exportado (cada entrada precisa de **`name`** e **`schema`**).
4. Rodar **`bun run gens`** para regerar só `cms/faststore/sections.json`, ou **`bun run sync`** quando também for necessário **`faststore cms-sync`** com a VTEX (ver `README.md`).

### Props e contrato de dados

- A **interface de props pode ser alterada** (renomear campos, achatar objetos, tipos mais estritos) se isso simplificar o schema ou o uso no Fast Store.
- **Restrição:** o componente deve **continuar renderizando como na Deco** (paridade visual). Ajustes só de implementação, não de desenho da interface, salvo se o time decidir refino visual explícito.

### Adaptações comuns Preact → React

| Tema                    | Orientação                                                                                                                                               |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Imports                 | `preact`, `preact/hooks` → `react` (e `react-dom` quando necessário). Evitar dependências Preact-only.                                                   |
| JSX                     | Em React, usar `className` (não `class`). Garantir `key` em listas.                                                                                      |
| Tipos                   | `FunctionComponent` / props explícitas; alinhar ao padrão dos outros componentes em `src/components/`.                                                   |
| Rotas / loaders (Fresh) | O componente migrado é só UI + props; lógica de rota fica nas páginas/overrides Fast Store, não copiar acoplamento Deno/Fresh para dentro do componente. |
| Estado e efeitos        | Reescrever com APIs React (`useState`, `useEffect`, etc.) equivalentes aos hooks Preact.                                                                 |

### Checklist do componente

```
- [ ] Imports e JSX válidos para React
- [ ] Layout e estilos equivalentes à Deco (referência visual ou DOM)
- [ ] Export …Schema (SchemaObject) alinhado às props + entrada em cms/faststore/sections.ts (name + schema)
- [ ] bun run gens (local) e bun run sync quando for publicar schemas no CMS VTEX
```

---

## 2) Migrar conteúdo de CMS (pasta `.deco` → mocks em código)

### Onde está o conteúdo na Deco

No repositório Deco, o conteúdo que alimenta seções e componentes fica na pasta **`.deco`** na **raiz** do projeto (arquivos geridos pelo ecossistema Deco — não versionar cópia integral no Fast Store sem necessidade; **ler** do clone do `lojastorra-2` durante a migração).

### Limitação

**Não existe** fluxo automático confiável para enviar esse conteúdo direto ao **CMS do Fast Store (VTEX)**. O caminho suportado nesta migração é **intermediário em código**.

### Estratégia: mockar em código

1. **Inspecionar** `.deco` no clone do `lojastorra-2` e identificar blocos que correspondem a cada seção/componente (textos, imagens, listas, flags).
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
- [ ] Conteúdo relevante localizado em .deco no repo Deco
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
