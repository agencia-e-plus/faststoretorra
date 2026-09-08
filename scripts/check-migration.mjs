import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const violations = [];
const sources = [];
const walk = (directory) => {
	for (const entry of readdirSync(directory, { withFileTypes: true })) {
		const file = path.join(directory, entry.name);
		if (entry.isDirectory()) walk(file);
		else sources.push(file);
	}
};
walk(path.join(root, 'src'));

const packageJson = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'));
for (const name of ['@faststore/cli', '@faststore/core', 'sass', 'daisyui']) {
	if (packageJson.dependencies?.[name] || packageJson.devDependencies?.[name]) {
		violations.push(`package.json: forbidden dependency ${name}`);
	}
}
for (const [name, command] of Object.entries(packageJson.scripts ?? {})) {
	if (/\bfaststore\s+(?:dev|build|start|test)|\.faststore|styles\.generated\.css/.test(command)) {
		violations.push(`package.json: legacy script ${name}`);
	}
}

let stylesheetImports = 0;
for (const file of sources) {
	const relative = path.relative(root, file);
	if (/\.(?:scss|sass|css)$/.test(file)) violations.push(`${relative}: extra authored stylesheet`);
	if (!/\.(?:ts|tsx|js|jsx)$/.test(file)) continue;
	const source = readFileSync(file, 'utf8');
	for (const [index, line] of source.split('\n').entries()) {
		if (
			/(?:from\s*|import\s*|require\s*\()\s*['"](?:@faststore\/core(?:\/|['"])|next\/router['"]|[^'"]*\.faststore\/)/.test(
				line,
			)
		) {
			violations.push(`${relative}:${index + 1}: legacy runtime import`);
		}
		if (/(?:from\s*|import\s*)['"][^'"]*tailwind\.css['"]/.test(line)) stylesheetImports += 1;
		if (/-\[(?:-?\d+(?:\.\d+)?(?:px|rem|em|vh|vw|%)|#[0-9a-fA-F]|(?:rgb|hsl)a?\(|calc\()/.test(line)) {
			violations.push(`${relative}:${index + 1}: arbitrary literal visual utility`);
		}
	}
}
if (stylesheetImports !== 1) violations.push(`Expected one root Tailwind import; found ${stylesheetImports}`);
const stylesheet = readFileSync(path.join(root, 'tailwind.css'), 'utf8');
if (/@plugin|@utility|@apply|daisyui|@faststore\/ui/.test(stylesheet)) {
	violations.push('tailwind.css: non-stock styling or component-style bridge');
}

if (violations.length) {
	console.error(violations.join('\n'));
	console.error(`Migration checks failed: ${violations.length} issue(s).`);
	process.exitCode = 1;
} else {
	console.log(`Migration source checks passed (${sources.length} source files inspected).`);
}
