import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const ROOT = path.resolve(__dirname, "..");
const SPRITES_PATH = path.join(ROOT, "public", "sprites.svg");
const ICONS_FOLDER = path.join(ROOT, "icons");
const TYPES_PATH = path.join(ROOT, "src", "components", "ui", "IconTypes.ts");

interface IconData {
  name: string;
  content: string;
}

function readIconsFromFolder(): IconData[] {
  const icons: IconData[] = [];

  if (!fs.existsSync(ICONS_FOLDER)) {
    console.log(
      `Pasta ${ICONS_FOLDER} não encontrada. Crie a pasta e adicione arquivos .svg`,
    );
    return icons;
  }

  const files = fs.readdirSync(ICONS_FOLDER, { withFileTypes: true });

  for (const file of files) {
    if (!file.isFile() || !file.name.endsWith(".svg")) continue;

    const name = file.name.replace(".svg", "");
    const filePath = path.join(ICONS_FOLDER, file.name);
    const svgContent = fs.readFileSync(filePath, "utf-8");

    const symbolContent = svgContent
      .replace("<svg", `<symbol id="${name}"`)
      .replace("</svg>", "</symbol>");

    icons.push({ name, content: symbolContent });
  }

  return icons.sort((a, b) => a.name.localeCompare(b.name));
}

function formatSvg(svg: string): string {
  let formatted = svg.replace(/>\s+</g, "><").trim();
  formatted = formatted.replace(/(<\/?\w+[^>]*>)/g, "\n$1");

  const lines = formatted.split("\n").filter((line) => line.trim());
  let indent = 0;
  const indentedLines = lines.map((line) => {
    const trimmed = line.trim();

    if (trimmed.startsWith("</")) {
      indent = Math.max(0, indent - 1);
    }

    const indentedLine = "  ".repeat(indent) + trimmed;

    if (
      trimmed.startsWith("<") &&
      !trimmed.startsWith("</") &&
      !trimmed.endsWith("/>")
    ) {
      indent++;
    }

    return indentedLine;
  });

  return indentedLines.join("\n");
}

function generateSprite(icons: IconData[]): void {
  const symbolsContent = icons.map(({ content }) => content).join("");

  const sprite = `<svg style="display:none" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" version="1.1">${symbolsContent}</svg>`;

  const formattedSprite = formatSvg(sprite);

  fs.mkdirSync(path.dirname(SPRITES_PATH), { recursive: true });
  fs.writeFileSync(SPRITES_PATH, formattedSprite + "\n");
  console.log(
    `✓ ${path.relative(ROOT, SPRITES_PATH)} atualizado com ${
      icons.length
    } ícones`,
  );
}

function generateTypes(icons: IconData[]): void {
  const iconNames = icons.map(({ name }) => `"${name}"`).join(", ");

  const content = `export const icons = [${iconNames}] as const;

export type AvailableIcons = (typeof icons)[number];
`;

  fs.mkdirSync(path.dirname(TYPES_PATH), { recursive: true });
  fs.writeFileSync(TYPES_PATH, content);
  console.log(`✓ ${path.relative(ROOT, TYPES_PATH)} atualizado`);
}

function syncIcons(): void {
  console.log("Sincronizando ícones...\n");

  const icons = readIconsFromFolder();

  if (icons.length === 0) {
    console.log(
      "Nenhum ícone encontrado na pasta public/icons. Adicione arquivos .svg e rode novamente.",
    );
    return;
  }

  generateSprite(icons);
  generateTypes(icons);

  console.log("\n✓ Sincronização concluída!");
}

syncIcons();
