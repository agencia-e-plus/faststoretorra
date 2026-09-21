import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';

import { filterMatching, Matchable, MatcherContext } from '../sdk/matcher';
import { Product } from '../sdk/vtex/product';
import { useDevice } from './useDevice';

/**
 * Matcher context for the current request/navigation.
 *
 * O path vem do router (`asPath`), que já é o caminho concreto durante o SSR das páginas com
 * `getStaticProps`. Antes ele começava vazio e só era preenchido depois do mount, então toda seção
 * com matcher de URL renderizava `null` no servidor e era INSERIDA após a hidratação — medimos isso
 * como a maior fonte de CLS da home (um BannerMosaic de 327px entrando dentro da dobra) e ainda
 * escondia esse conteúdo dos crawlers.
 *
 * O estado do cliente só sobrescreve o valor do router DEPOIS do mount, então o primeiro render do
 * cliente é idêntico ao do servidor e não há divergência de hidratação. O listener de `popstate`
 * mantém o path correto em navegações client-side.
 */
export const useMatcherContext = (product?: Product): MatcherContext => {
	const { isMobile } = useDevice();
	const router = useRouter();
	const [clientPath, setClientPath] = useState<string | null>(null);

	useEffect(() => {
		const read = () => setClientPath(window.location.pathname);
		read();
		window.addEventListener('popstate', read);
		return () => window.removeEventListener('popstate', read);
	}, []);

	// `asPath` traz query/hash; os matchers comparam só o caminho.
	const routerPath = router?.asPath ? router.asPath.split(/[?#]/)[0] : '';

	return { currentUrl: clientPath ?? routerPath, isMobile, product };
};

/**
 * Filters CMS items by matcherConfig.
 *
 * Roda de forma síncrona no SSR/primeiro paint (data, URL e product/cluster/category quando
 * `product` é informado).
 */
export const useMatching = <T extends Matchable>(array: Array<T> | undefined, product?: Product): Array<T> => {
	const context = useMatcherContext(product);

	return filterMatching(array, context);
};
