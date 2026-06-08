# Referência — templates de seção Fast Store

## Seção mínima (com Section envelope)

**`src/components/sections/example-section/ExampleSection.tsx`**

```tsx
import { Section, SectionProps, SectionSchema } from '../../ui/Section';
import { EXAMPLE_SECTION_MOCK } from './example-section.mock';

export interface ExampleSectionProps {
	sectionProps: SectionProps;
	headline?: string;
}

export const ExampleSection = ({ sectionProps, headline }: ExampleSectionProps) => (
	<Section {...sectionProps}>
		<div className="container mx-auto px-4">{headline && <h2>{headline}</h2>}</div>
	</Section>
);

export const ExampleSectionSchema: SchemaObject<ExampleSectionProps> = {
	type: 'object',
	title: 'Example Section - Store Name',
	default: EXAMPLE_SECTION_MOCK,
	properties: {
		sectionProps: SectionSchema,
		headline: {
			type: 'string',
			title: 'Título',
		},
	},
};
```

**`example-section.mock.ts`**

```ts
import type { ExampleSectionProps } from './ExampleSection';

export const EXAMPLE_SECTION_MOCK: ExampleSectionProps = {
	sectionProps: {},
	headline: 'Preview headline',
};
```

**`index.tsx`**

```tsx
import { ExampleSection as ExampleSectionComponent, ExampleSectionProps } from './ExampleSection';

export const ExampleSection = (props: ExampleSectionProps) => {
	return <ExampleSectionComponent {...props} />;
};

export { ExampleSectionSchema } from './ExampleSection';
```

## Subschema para item de array

```tsx
export interface LinkItem {
	label: string;
	url: string;
}

const LinkItemSchema: SchemaObject<LinkItem> = {
	type: 'object',
	title: 'Link',
	required: ['label', 'url'],
	properties: {
		label: { type: 'string', title: 'Texto' },
		url: { type: 'string', title: 'URL' },
	},
};

// Em ExampleSectionSchema:
// links: { type: 'array', title: 'Links', items: LinkItemSchema }
```

## Schema em arquivo separado

Para seções grandes (ex.: carrosséis, headers):

```
example-section/
├── index.tsx
├── ExampleSection.tsx      # UI + ExampleSectionProps
├── example-section-schemas.ts  # ExampleSectionSchema + subschemas
└── example-section.mock.ts
```

**`index.tsx`**

```tsx
export { ExampleSectionSchema } from './example-section-schemas';
```

## Seção sem envelope Section

Algumas seções (ex.: `GlobalConfig`, slots de página) não usam `<Section>`. Omitir `sectionProps` das props e do schema; seguir o mesmo registro index + sections.

## Registro duplo (obrigatório)

```tsx
// src/components/index.tsx — ordem alfabética ou agrupada como o projeto
import { ExampleSection } from './sections/example-section';

export default {
	ExampleSection,
};
```

```ts
// cms/faststore/sections.ts
import { ExampleSectionSchema } from '../../src/components/sections/example-section';

export default [{ name: 'ExampleSection', schema: ExampleSectionSchema }];
```

## Geração do JSON

```bash
# Ajustar conforme package.json do projeto
bun run gens
# ou: npm run gens

# Com sync VTEX (se existir)
bun run sync
```

O script típico (`scripts/gens.ts`) mescla `{ title: name, ...schema }` e grava `cms/faststore/sections.json`. Não editar `sections.json` manualmente.

## Renomear seção

1. Renomear pasta/arquivos e exports internos.
2. Atualizar import + chave em `src/components/index.tsx`.
3. Atualizar import + `name` em `cms/faststore/sections.ts`.
4. Buscar referências (páginas, mocks, testes).
5. `bun run gens`.

## Diff de review rápido

```bash
# Nomes em index.tsx (chaves do default export)
# vs names em sections.ts — devem ser idênticos e na mesma intenção de cobertura
```
