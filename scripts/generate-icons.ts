import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const ROOT = path.resolve(__dirname, '..');
const SPRITES_PATH = path.join(ROOT, 'public', 'sprites.svg');
const UI_SPRITES_PATH = path.join(ROOT, 'public', 'sprites-ui.svg');
const EXTRA_SPRITES_PATH = path.join(ROOT, 'public', 'sprites-extra.svg');
const ICONS_FOLDER = path.join(ROOT, 'icons');
const TYPES_PATH = path.join(ROOT, 'src', 'components', 'ui', 'IconTypes.ts');

interface IconData {
	name: string;
	content: string;
}

function readIconsFromFolder(): IconData[] {
	const icons: IconData[] = [];

	if (!fs.existsSync(ICONS_FOLDER)) {
		console.log(`Pasta ${ICONS_FOLDER} não encontrada. Crie a pasta e adicione arquivos .svg`);
		return icons;
	}

	const files = fs.readdirSync(ICONS_FOLDER, { withFileTypes: true });

	for (const file of files) {
		if (!file.isFile() || !file.name.endsWith('.svg')) continue;

		const name = file.name.replace('.svg', '');
		const filePath = path.join(ICONS_FOLDER, file.name);
		const svgContent = fs.readFileSync(filePath, 'utf-8');

		const symbolContent = svgContent.replace('<svg', `<symbol id="${name}"`).replace('</svg>', '</symbol>');

		icons.push({ name, content: symbolContent });
	}

	return icons.sort((a, b) => a.name.localeCompare(b.name));
}

function formatSvg(svg: string): string {
	let formatted = svg.replace(/>\s+</g, '><').trim();
	formatted = formatted.replace(/(<\/?\w+[^>]*>)/g, '\n$1');

	const lines = formatted.split('\n').filter((line) => line.trim());
	let indent = 0;
	const indentedLines = lines.map((line) => {
		const trimmed = line.trim();

		if (trimmed.startsWith('</')) {
			indent = Math.max(0, indent - 1);
		}

		const indentedLine = '  '.repeat(indent) + trimmed;

		if (trimmed.startsWith('<') && !trimmed.startsWith('</') && !trimmed.endsWith('/>')) {
			indent++;
		}

		return indentedLine;
	});

	return indentedLines.join('\n');
}

function referencedIcons(icons: IconData[]): Set<string> {
	const names = new Set(icons.map(({ name }) => name));
	const referenced = new Set<string>();
	const visit = (folder: string) => {
		if (!fs.existsSync(folder)) return;
		for (const entry of fs.readdirSync(folder, { withFileTypes: true })) {
			const filePath = path.join(folder, entry.name);
			if (entry.isDirectory()) {
				visit(filePath);
			} else if (entry.isFile() && /\.(?:tsx?|json)$/.test(entry.name) && filePath !== TYPES_PATH) {
				for (const match of fs.readFileSync(filePath, 'utf-8').matchAll(/(['"`])([\w-]+)\1/g)) {
					if (names.has(match[2])) referenced.add(match[2]);
				}
			}
		}
	};
	visit(path.join(ROOT, 'src', 'components'));
	visit(path.join(ROOT, '.deco', 'blocks'));

	const references = new Map<string, Set<string>>();
	for (const { name, content } of icons) {
		for (const match of content.matchAll(
			/\bid\s*=\s*['"]([^'"]+)['"]|(?:url\(\s*['"]?\s*#|(?:xlink:)?href\s*=\s*['"]#)([^)'"\s]+)/g,
		)) {
			const id = match[1] ?? match[2];
			const owners = references.get(id) ?? new Set<string>();
			owners.add(name);
			references.set(id, owners);
		}
	}
	let previousSize = -1;
	while (previousSize !== referenced.size) {
		previousSize = referenced.size;
		for (const owners of references.values()) {
			if ([...owners].some((name) => referenced.has(name))) {
				for (const name of owners) referenced.add(name);
			}
		}
	}
	return referenced;
}

function generateSprite(icons: IconData[], outputPath: string): void {
	const symbolsContent = icons.map(({ content }) => content).join('');

	const sprite = `<svg style="display:none" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" version="1.1">${symbolsContent}</svg>`;

	const formattedSprite = formatSvg(sprite);

	fs.mkdirSync(path.dirname(outputPath), { recursive: true });
	fs.writeFileSync(outputPath, formattedSprite + '\n');
	console.log(`✓ ${path.relative(ROOT, outputPath)} atualizado com ${icons.length} ícones`);
}

function generateTypes(icons: IconData[], extraIcons: IconData[]): void {
	const iconNames = icons.map(({ name }) => `"${name}"`).join(', ');
	const extraIconNames = extraIcons.map(({ name }) => `"${name}"`).join(', ');

	const content = `export const icons = [${iconNames}] as const;

export type AvailableIcons = (typeof icons)[number];

export const extraIcons = [${extraIconNames}] as const satisfies readonly AvailableIcons[];
`;

	fs.mkdirSync(path.dirname(TYPES_PATH), { recursive: true });
	fs.writeFileSync(TYPES_PATH, content);
	console.log(`✓ ${path.relative(ROOT, TYPES_PATH)} atualizado`);
}

function syncIcons(): void {
	console.log('Sincronizando ícones...\n');

	const icons = readIconsFromFolder();

	if (icons.length === 0) {
		console.log('Nenhum ícone encontrado na pasta public/icons. Adicione arquivos .svg e rode novamente.');
		return;
	}

	const referenced = referencedIcons(icons);
	const uiIcons = icons.filter(({ name }) => referenced.has(name));
	const extraIcons = icons.filter(({ name }) => !referenced.has(name));
	generateSprite(icons, SPRITES_PATH);
	generateSprite(uiIcons, UI_SPRITES_PATH);
	generateSprite(extraIcons, EXTRA_SPRITES_PATH);
	generateTypes(icons, extraIcons);

	console.log('\n✓ Sincronização concluída!');
}

syncIcons();
