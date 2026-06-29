// Script desativado
process.exit(0);

const { access, cp, readdir } = require('fs/promises');
const { constants } = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const source = path.join(root, 'custom-public');
const target = path.join(root, '.faststore/public');

async function exists(filePath) {
	try {
		await access(filePath, constants.F_OK);
		return true;
	} catch {
		return false;
	}
}

async function main() {
	if (!(await exists(source))) {
		console.log('copy-custom-public: custom-public not found, skipping');
		return;
	}

	if (!(await exists(target))) {
		console.error('copy-custom-public: .faststore/public not found — run faststore build first');
		process.exit(1);
	}

	const entries = await readdir(source, { withFileTypes: true });

	for (const entry of entries) {
		await cp(path.join(source, entry.name), path.join(target, entry.name), {
			recursive: true,
			force: true,
		});
	}

	console.log('copy-custom-public: copied custom-public → .faststore/public');
}

void main();
