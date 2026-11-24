/**
 * Marca o lugar da página onde o Torra Stories aparece. O script do embed já é
 * carregado nas global sections (ThirdPartyScripts) e monta o widget em todo
 * `[data-torra-stories]` que encontrar, inclusive após navegação client-side
 * (MutationObserver). Quais páginas exibem cada posição é decidido no próprio
 * sistema de stories.
 */
export function WebStorie() {
	return <div data-torra-stories="" />;
}
