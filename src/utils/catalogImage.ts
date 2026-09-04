import type { ImageLoader } from 'next/image';

/**
 * URLs de imagem do catálogo VTEX: `/arquivos/ids/{id}[-{largura}-{altura}]/{arquivo}`.
 * O sufixo de dimensões é opcional porque a API entrega a URL sem redimensionamento.
 */
const CATALOG_IMAGE_PATH = /\/arquivos\/ids\/(\d+)(?:-\d+-(?:\d+|auto))?\//;

/**
 * Redimensiona uma imagem de catálogo para uma moldura exata. Quando a proporção da origem
 * é diferente da moldura, a VTEX encaixa a imagem inteira e completa o restante com branco,
 * em vez de cortá-la.
 */
export const resizeCatalogImage = (src: string, width: number, height: number) => {
	const match = src.match(CATALOG_IMAGE_PATH);

	if (!match) return null;

	return src.replace(match[0], `/arquivos/ids/${match[1]}-${Math.round(width)}-${Math.round(height)}/`);
};

/**
 * Loader que mantém toda imagem de produto na proporção padrão da loja, independentemente do
 * formato do arquivo cadastrado. Imagens que não são do catálogo seguem sem alteração.
 */
export const createCatalogImageLoader =
	(frameWidth: number, frameHeight: number): ImageLoader =>
	({ src, width }) =>
		resizeCatalogImage(src, width, (width * frameHeight) / frameWidth) ?? src;
