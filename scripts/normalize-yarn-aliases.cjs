const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const lockPath = path.join(root, 'yarn.lock');

if (fs.existsSync(lockPath)) {
	const manifest = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
	const aliases = new Map();

	for (const [alias, specifier] of Object.entries({ ...manifest.dependencies, ...manifest.devDependencies })) {
		if (!specifier.startsWith('npm:')) continue;

		const packageName = specifier.slice(4, specifier.lastIndexOf('@'));
		aliases.set(`"${packageName}@${specifier}":`, `"${alias}@${specifier}":`);
	}

	const original = fs.readFileSync(lockPath, 'utf8');
	const normalized = original
		.split('\n')
		.map((line) => aliases.get(line) ?? line)
		.join('\n');

	if (normalized !== original) fs.writeFileSync(lockPath, normalized);
}
