import { readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, test } from 'bun:test';

// Guard against the #56 regression: a wholesale regenerate of `.deco/meta.gen.json`
// (blocks-cli output) that silently drops the hand-authored Mustache `title`s.
//
// The Deco Studio reads `meta.gen.json` to label array items in the CMS. Mustache
// titles like `{{{label.text}}}` (Header menu) or `{{{matcherConfig.matchers.0.urlRegex}}}`
// (DescriptionSEOPLP) are declared in the section schemas and land in `cms/faststore/sections.json`
// via `bun run gens`. They must ALSO be mirrored into `meta.gen.json` — otherwise the
// CMS falls back to generic "Item N" labels. `sections.json` is the source of truth here.
//
// If this test fails after regenerating `meta.gen.json`, re-apply the missing Mustache
// titles (run the full `bun run deco:generate`, whose `finalize-deco-meta.ts` step restores
// them from `sections.json`, or patch them in by hand as in PRs #51 / #58).

const projectRoot = path.resolve(import.meta.dirname, '../..');

function read(relativePath: string): string {
	return readFileSync(path.join(projectRoot, relativePath), 'utf8');
}

/** Every distinct Mustache template (`{{{ ... }}}`) that appears in a JSON artifact. */
function mustacheTemplates(json: string): Set<string> {
	return new Set(json.match(/\{\{\{[^}]+\}\}\}/g) ?? []);
}

describe('Mustache item titles stay mirrored across generated artifacts', () => {
	const sections = read('cms/faststore/sections.json');
	const meta = read('.deco/meta.gen.json');

	const inSections = [...mustacheTemplates(sections)];

	test('sections.json actually declares Mustache titles (sanity)', () => {
		// If this ever hits 0, the source of truth changed — revisit this guard.
		expect(inSections.length).toBeGreaterThan(0);
	});

	test.each(inSections)('meta.gen.json mirrors the Mustache title %s', (template) => {
		expect(meta).toContain(template);
	});
});
