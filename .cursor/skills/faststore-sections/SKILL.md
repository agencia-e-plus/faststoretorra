---
name: faststore-sections
description: >-
    Cria, edita e revisa seções Fast Store (blocos CMS): componente React,
    SchemaObject, registro em src/components/index.tsx e cms/faststore/sections.ts,
    geração de sections.json. Use ao implementar nova seção, alterar schema/props,
    revisar PR de seção ou auditar paridade index.tsx ↔ sections.ts. Em pedidos de
    revisão, aplicar as correções no código (não só relatar), salvo se o usuário
    pedir explicitamente review-only.
---

# Seções Fast Store

Skill genérica para projetos Fast Store customizados.

Antes de implementar, **leia seções existentes do projeto alvo** para absorver convenções locais (sufixo de `title`, pasta base, mocks, hooks globais).

---

## O que é uma seção

Unidade registrada no CMS: módulo React + **`NomeDaSecaoSchema`** + entrada em **`cms/faststore/sections.ts`** + chave no default export de **`src/components/index.tsx`**.

Caminhos típicos (confirmar no repo):

| Artefato                | Caminho usual                           |
| ----------------------- | --------------------------------------- |
| Implementação           | `src/components/sections/<nome-kebab>/` |
| Registro de componentes | `src/components/index.tsx`              |
| Registro de schemas CMS | `cms/faststore/sections.ts`             |
| JSON gerado             | `cms/faststore/sections.json`           |
| Script de geração       | `scripts/gens.ts` (ou equivalente)      |

---

## Contrato espelho (obrigatório)

**`sections.ts` espelha `index.tsx` 1:1:**

- Mesmo conjunto de seções (nada só no CMS ou só no index).
- **`name`** em `sections.ts` = **chave** no default export de `index.tsx` = identificador PascalCase do componente (**sem** `.tsx`).
- **Não** usar rótulos traduzidos ou aliases diferentes entre os dois arquivos.

Exemplo:

```tsx
// src/components/index.tsx
import { MySection } from './sections/my-section';

export default {
	// …
	MySection,
};
```

```ts
// cms/faststore/sections.ts
import { MySectionSchema } from '../../src/components/sections/my-section';

const sections = [
	// …
	{ name: 'MySection', schema: MySectionSchema },
];
```

---

## Anatomia de arquivos

### `index.tsx` da seção (wrapper fino)

Contrato fixo — **só** isto:

```tsx
import { MySection as MySectionComponent, MySectionProps } from './MySection';

export const MySection = (props: MySectionProps) => {
	return <MySectionComponent {...props} />;
};

export { MySectionSchema } from './MySection';
```

**Proibido** no `index.tsx`: mocks, lógica de UI, reexport de tipos/subcomponentes/helpers.

### Arquivo de implementação (`MySection.tsx`)

- **`MySectionProps`**: interface tipada das props da seção.
- Componente com a UI.
- **`MySectionSchema`**: `SchemaObject<MySectionProps>` exportado no mesmo arquivo ou em `*-schemas.ts` quando grande.

### Seções com envelope de página

Quando o projeto usa `<Section>` (`src/components/ui/Section.tsx` ou equivalente):

- Props incluem **`sectionProps: SectionProps`**.
- Schema agregado inclui **`sectionProps: SectionSchema`**.
- Marcação envolvida em **`<Section {...sectionProps}>…</Section>`**.

### Organização

| Tamanho | Estrutura                                                                                                                          |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Pequena | Um arquivo (`MySection.tsx`) com props, UI e schema.                                                                               |
| Grande  | `MySection.tsx` agrega schema; subcomponentes em arquivos PascalCase; subschemas no mesmo arquivo do subtipo ou em `*-schemas.ts`. |
| Mock    | `my-section.mock.ts` com constante exportada (`MY_SECTION_MOCK`).                                                                  |

### Mock e `default`

- Mock em arquivo dedicado, importado **no arquivo do schema** (não no `index.tsx`).
- Schema raiz: **`default: MY_SECTION_MOCK`** para preview/valores iniciais no CMS.

---

## Schema (`SchemaObject`)

Tipagem global usual: `SchemaObject<T>` em `src/typings/types.d.ts` (ou equivalente).

```ts
export const MySectionSchema: SchemaObject<MySectionProps> = {
	type: 'object',
	title: 'My Section - Nome da Loja', // literal; ver regra abaixo
	default: MY_SECTION_MOCK, // quando houver mock
	properties: {
		sectionProps: SectionSchema, // quando usar Section
		// …campos editáveis
	},
};
```

### `title` da seção raiz

- String **literal** no schema (sem helper/função em runtime).
- Padrão comum: label em inglês derivado do PascalCase + sufixo da loja — ex.: `BannerSlider` → `'Banner Slider - Acme'`.
- Descobrir o sufixo lendo schemas existentes do projeto.
- Subschemas: `title` por campo, preferencialmente no idioma dos editores do CMS.

### Widgets CMS (`ui:widget`)

Valores suportados pelo admin Fast Store VTEX:

| Widget              | Uso             |
| ------------------- | --------------- |
| `checkboxes`        | Flags/booleanos |
| `image-uploader`    | Upload local    |
| `date-time`         | Data/hora       |
| `draftjs-rich-text` | Texto rico      |
| `media-gallery`     | Biblioteca VTEX |

**Não** usar `format` no JSON Schema; preferir `widget`. Sem widget compatível, omitir e usar tipo primitivo.

### Subschemas

Para itens de array ou objetos aninhados: interface/type + `SubItemSchema` colocalizados; referenciar em `items` ou `properties`.

---

## Fluxo: criar seção

Copie e marque o progresso:

```
- [ ] 1. Ler 2–3 seções existentes no projeto (index, schema, registro CMS)
- [ ] 2. Definir NomeDaSecao (PascalCase) e pasta kebab-case
- [ ] 3. Criar MySection.tsx (+ mock, subcomponentes se necessário)
- [ ] 4. Criar index.tsx wrapper (contrato fino)
- [ ] 5. Importar e adicionar chave em src/components/index.tsx
- [ ] 6. Importar schema e adicionar { name, schema } em cms/faststore/sections.ts
- [ ] 7. Rodar script de geração (ex.: bun run gens / npm run gens)
- [ ] 8. Validar: TypeScript, paridade index ↔ sections, preview local
```

---

## Fluxo: editar seção

1. Identificar se a mudança é **props/UI**, **schema** ou **registro**.
2. Manter **`MySectionProps`** e **`MySectionSchema`** sincronizados.
3. Renomear seção → atualizar **componente, pasta, chave index, `name` sections, imports**.
4. Após alterar schema → regerar `sections.json`.
5. Se props passam a vir de hook global existente, **remover** duplicata do schema (não expor no CMS o que já é global).

---

## Fluxo: revisar seção

**Comportamento padrão:** revisar **e implementar** as correções necessárias (refatorar arquivos, registrar no CMS, regerar `sections.json`, corrigir bugs relacionados). Só entregar relatório sem código se o usuário pedir explicitamente review-only ou análise sem alterações.

Ordem de execução:

```
- [ ] 1. Ler a seção alvo + 1–2 seções de referência no mesmo projeto
- [ ] 2. Auditar com o checklist abaixo
- [ ] 3. Implementar correções (prioridade: registro, contrato espelho, wrapper fino, schema/props, bugs de runtime)
- [ ] 4. Rodar gens e validar TypeScript
- [ ] 5. Resumir o que foi encontrado e o que foi corrigido
```

Checklist de review:

### Registro

- [ ] Chave em `index.tsx` === `name` em `sections.ts`
- [ ] Nenhuma seção órfã (só em um dos arquivos)
- [ ] `sections.json` regerado se o schema mudou

### `index.tsx` da seção

- [ ] Wrapper fino (só repassa props + reexport schema)
- [ ] Sem mock importado aqui

### Schema

- [ ] `SchemaObject<Props>` tipado
- [ ] `title` raiz literal; campos com `title`/`description` claros
- [ ] `default` no raiz quando há mock
- [ ] Widgets só da lista suportada; sem `format`
- [ ] `sectionProps` presente quando a seção usa `<Section>`

### Implementação

- [ ] Props batem com schema
- [ ] Sem duplicar config global (hooks, tema, sessão)
- [ ] Listas com `key` estável
- [ ] Arquivos novos em inglês

### CMS / build

- [ ] Script `gens` executado sem erro
- [ ] Se o projeto usar sync VTEX: `sync` ou `faststore cms-sync` conforme README

---

## Descoberta no projeto alvo

Ao usar em repo desconhecido, localizar antes de codificar:

1. Default export de **`src/components/index.tsx`** (ou caminho equivalente).
2. Array **`cms/faststore/sections.ts`**.
3. Comando de geração em **`package.json`** (`gens`, `sync`).
4. **`Section` / `SectionSchema`** — se o projeto usa envelope.
5. **`SchemaObject`** e widgets em typings globais.
6. Hooks globais (`useGlobalConfig`, etc.) para evitar props redundantes.

Adaptar exemplos de caminho se o starter usar outra árvore; **preservar o contrato espelho** index ↔ sections.

---

## Anti-padrões

| Evitar                                | Preferir                                                                                     |
| ------------------------------------- | -------------------------------------------------------------------------------------------- |
| Lógica no `index.tsx` da seção        | Implementação em `MySection.tsx`                                                             |
| `name` traduzido em `sections.ts`     | PascalCase idêntico ao index                                                                 |
| Schema sem tipo `SchemaObject<Props>` | Props e schema sempre pareados                                                               |
| Título montado em runtime             | Literal no schema                                                                            |
| Registrar seção sem regerar JSON      | Rodar `gens` após mudança de schema                                                          |
| Componente comum como seção CMS       | UI compartilhada em `components/ui/` ou `components/common/`; seção só se for bloco editável |

---

## Referência

Templates e exemplos mínimos: [reference.md](reference.md)
