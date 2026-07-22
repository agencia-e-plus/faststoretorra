import path from 'node:path';

const projectRoot = path.resolve(import.meta.dirname, '../..');
const bun = process.execPath;
const tsx = path.join(projectRoot, 'node_modules/.bin/tsx');

const commands = [
	[bun, 'run', 'deco:runtime'],
	[bun, 'run', 'deco:adapters'],
	[
		tsx,
		'node_modules/@decocms/blocks-cli/scripts/generate.ts',
		'--force',
		'--skip',
		'schema',
		'--no-registry',
		'--skip-apps',
		'--site',
		'starter.store',
		'--namespace',
		'site',
	],
	[
		bun,
		'node_modules/@decocms/blocks-cli/scripts/generate-schema.ts',
		'--sections',
		'src/sections',
		'--loaders',
		'src/loaders',
		'--site',
		'starter.store',
		'--namespace',
		'site',
		'--platform',
		'faststore',
		'--skip-apps',
		'--compose',
		'--framework',
		'faststore',
	],
	[bun, 'scripts/finalize-deco-meta.ts'],
];

for (const command of commands) {
	const result = Bun.spawnSync({
		cmd: command,
		cwd: projectRoot,
		env: process.env,
		stderr: 'inherit',
		stdout: 'inherit',
	});
	if (result.exitCode !== 0) process.exit(result.exitCode);
}
