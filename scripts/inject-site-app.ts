import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

type SectionsUnion = { anyOf?: unknown[] };

type DecoMeta = {
	manifest: {
		blocks: {
			apps: Record<string, unknown>;
			[blockType: string]: Record<string, unknown>;
		};
	};
	schema: {
		definitions: Record<string, unknown>;
		root: {
			apps: { anyOf: unknown[] };
			sections?: SectionsUnion;
			[blockType: string]: unknown;
		};
	};
};

// The blocks CLI runs with `--skip-apps` (scripts/deco/generate.ts), so the
// `site/apps/site.ts` app is never discovered. Inject it here — after every
// regenerate — so the Site settings form stays editable in the Deco CMS. This
// step reads nothing from disk except `.deco/meta.gen.json`; the section schemas
// themselves are inferred from the `src/sections/*.tsx` Props by the blocks CLI.
const SITE_APP_KEY = 'site/apps/site.ts';
const SITE_APP_SOURCE = 'src/apps/site.ts';

function base64(value: string): string {
	return Buffer.from(value).toString('base64');
}

/**
 * The `site/apps/site.ts` Props schema. `globalSections` is a section list — its
 * `items` is filled at inject time from the live `schema.root.sections` union so
 * the CMS offers the same section picker as a page editor.
 */
function siteAppPropsSchema(sectionsUnion: SectionsUnion): Record<string, unknown> {
	return {
		type: 'object',
		title: 'Site',
		properties: {
			globalSections: {
				type: 'array',
				title: 'Seções globais',
				description: 'Seções renderizadas no topo de todas as páginas da loja.',
				items: { anyOf: structuredClone(sectionsUnion.anyOf ?? []) },
			},
		},
	};
}

/** Register the `site/apps/site.ts` app in the manifest, root schema and definitions. */
export function injectSiteApp(meta: DecoMeta): void {
	const refKey = base64(SITE_APP_KEY); // block-key definition
	const propsKey = `${base64(SITE_APP_SOURCE)}@Props`; // Props definition
	const refRef = `#/definitions/${refKey}`;
	const propsRef = `#/definitions/${propsKey}`;

	meta.schema.definitions[propsKey] = siteAppPropsSchema(meta.schema.root.sections ?? {});
	meta.schema.definitions[refKey] = {
		title: SITE_APP_KEY,
		type: 'object',
		allOf: [{ $ref: propsRef }],
		required: ['__resolveType'],
		properties: {
			__resolveType: {
				type: 'string',
				enum: [SITE_APP_KEY],
				default: SITE_APP_KEY,
			},
		},
	};

	meta.manifest.blocks.apps ??= {};
	meta.manifest.blocks.apps[SITE_APP_KEY] = { $ref: refRef, namespace: 'site' };

	meta.schema.root.apps ??= { anyOf: [] };
	meta.schema.root.apps.anyOf ??= [];
	const alreadyRegistered = meta.schema.root.apps.anyOf.some(
		(entry) => typeof entry === 'object' && entry !== null && (entry as { $ref?: string }).$ref === refRef,
	);
	if (!alreadyRegistered) {
		meta.schema.root.apps.anyOf.push({ $ref: refRef, inputSchema: propsRef });
	}
}

async function main(): Promise<void> {
	const projectRoot = path.resolve(import.meta.dirname, '..');
	const metaPath = path.join(projectRoot, '.deco/meta.gen.json');
	const meta = JSON.parse(await readFile(metaPath, 'utf8')) as DecoMeta;

	injectSiteApp(meta);

	await writeFile(metaPath, `${JSON.stringify(meta, null, 2)}\n`);
	console.log(`deco meta: registered ${SITE_APP_KEY} → ${metaPath}`);
}

if (import.meta.main) {
	void main();
}
