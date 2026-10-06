import { matchesMatcherConfig, type MatcherContext } from '../../../../sdk/matcher';
import type { TopFiltersConfig } from './types';

function isGlobalConfig(config: TopFiltersConfig): boolean {
	return !config.matcherConfig?.matchers?.length;
}

/**
 * Resolve qual configuração de Top Filters vale para a URL atual.
 *
 * Paridade com `resolveFilterSetupState`/`TituloSEOPLP`: uma entrada sem
 * `matcherConfig` (ou com `matchers: []`) é a entrada "Global"; entradas com
 * matcher (URL/categoria/departamento/coleção/cluster) são específicas e têm
 * prioridade sobre a global. Entre específicas, a ordem no array decide.
 */
export function resolveActiveTopFiltersConfig(
	configs: TopFiltersConfig[] | undefined,
	currentPath: string | null,
): TopFiltersConfig | undefined {
	if (!configs?.length) return undefined;

	const context: MatcherContext = { currentUrl: currentPath ?? '', isMobile: false };

	const specific = configs.find(
		(config) => !isGlobalConfig(config) && matchesMatcherConfig(config.matcherConfig, context),
	);
	if (specific) return specific;

	return configs.find(isGlobalConfig);
}
