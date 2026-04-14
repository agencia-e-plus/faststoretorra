import sections from "../cms/faststore/sections";

type SectionEntry = { name: string; schema: Record<string, unknown> };

const out: SectionEntry[] = sections.map(({ name, component }) => {
  const schema = component.schema;
  if (!schema) {
    throw new Error(`gens: a seção "${name}" não define component.schema`);
  }
  return {
    name,
    schema: {
      title: name,
      ...schema,
    },
  };
});

const target = new URL("../cms/faststore/sections.json", import.meta.url);

async function main() {
  await Bun.write(target, `${JSON.stringify(out, null, 2)}\n`);
  console.log(`gens: wrote ${out.length} section(s) → ${target.pathname}`);
}

void main();
