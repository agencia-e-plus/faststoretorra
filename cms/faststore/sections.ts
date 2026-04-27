/**
 * @fileoverview Sections file for generating the sections.json file
 * @description This file is used to generate the sections.json file
 * @usage Run `bun run gens` (or `npm run gens` etc), which runs `scripts/gens.ts`, to generate `sections.json`. Cada seção exporta um schema (ex.: `HeaderSchema`) tipado como `SchemaObject`.
 * @author alanvncs
 */

import { GlobalConfigSchema } from '../../src/components/global-config';
import { HeaderSchema } from '../../src/components/header';
import { FooterSchema } from '../../src/components/footer';

type Section = {
	name: string;
	schema: SchemaObject;
};

const sections: Section[] = [
	{
		name: 'Configurações globais',
		schema: GlobalConfigSchema,
	},
	{
		name: 'Header',
		schema: HeaderSchema,
	},
	{
		name: 'Footer',
		schema: FooterSchema,
	},
];

export default sections;
