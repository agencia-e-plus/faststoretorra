import sections from '../cms/faststore/sections';

type SectionEntry = { name: string; schema: Record<string, unknown> };

const out: SectionEntry[] = sections.map(({ name, schema }) => {
	return {
		name,
		schema: {
			title: name,
			...schema,
		},
	};
});

const target = new URL('../cms/faststore/sections.json', import.meta.url);

async function main() {
	await Bun.write(target, `${JSON.stringify(out, null, 2)}\n`);
	console.log(`gens: wrote ${out.length} section(s) → ${target.pathname}`);
}

void main();
