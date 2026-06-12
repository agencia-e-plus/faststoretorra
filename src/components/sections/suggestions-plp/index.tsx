import { SuggestionsPLP as SuggestionsPLPComponent } from './SuggestionsPLP';
import type { SuggestionsPLPProps } from './suggestions-plp.types';

export const SuggestionsPLP = (props: SuggestionsPLPProps) => {
	return <SuggestionsPLPComponent {...props} />;
};

export { SuggestionsPLPSchema } from './suggestions-plp-schemas';
