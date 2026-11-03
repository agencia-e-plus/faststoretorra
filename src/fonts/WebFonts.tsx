import type { WebFontsHead as WebFontsHeadComponent } from './WebFontsHead';

/**
 * Só o `_document` do core renderiza isto, e ele roda apenas no servidor. Mas o `_app` do core
 * também importa este módulo (`ThirdPartyScripts` → `GlobalOverrides`), então um import estático
 * levava o CSS crítico e o @font-face para o bundle do cliente. No build do cliente o Next troca
 * `typeof window` por `"object"` e o webpack descarta o ramo, junto com o `require`.
 */
function WebFonts() {
	if (typeof window === 'undefined') {
		// eslint-disable-next-line @typescript-eslint/no-require-imports
		const { WebFontsHead } = require('./WebFontsHead') as { WebFontsHead: typeof WebFontsHeadComponent };
		return <WebFontsHead />;
	}

	return null;
}

export default WebFonts;
