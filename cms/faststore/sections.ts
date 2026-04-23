/**
 * @fileoverview Sections file for generating the sections.json file
 * @description This file is used to generate the sections.json file
 * @usage Run `bun run gens` (or `npm run gens` etc), which runs `scripts/gens.ts`, to generate `sections.json`. Cada seção exporta um schema (ex.: `HeaderSchema`) tipado como `SchemaObject`.
 * @author alanvncs
 */

import { HeaderSchema } from '../../src/components/header';

type Section = {
	name: string;
	schema: SchemaObject;
};

const sections: Section[] = [
	{
		name: 'Header',
		schema: HeaderSchema,
	},
];

export default sections;
