/**
 * Deco section for `CodePlayer`. The exported `Props` interface IS the CMS
 * schema — `deco schema` writes `.deco/schema.gen.json` from these types. Edit the types
 * here to change the section's CMS form; do not replace `Props` with
 * React.ComponentProps or Parameters<typeof CodePlayer>.
 */
import type { ComponentType } from 'react';

import { CodePlayer } from '../components/sections/code-player';

/**
 * @title Code Player - Lojas Torra
 * @description Injeta CSS e JavaScript condicionais por matchers (URL, data, produto, etc.). Snippets inativos ou sem match não são aplicados.
 */
export interface Props {
	/**
	 * @title Skip lazy loading
	 * @description Sem isso o FastStore reserva 100vh no topo (seção invisível) e o placeholder some no hydrate.
	 * @default true
	 */
	skipLazyLoadingSection?: boolean;
	/**
	 * @title Snippets
	 */
	items?: SnippetDeCodigo[];
}
/**
 * @title Snippet de código
 */
export interface SnippetDeCodigo {
	/**
	 * @title Nome (identificação)
	 * @description Rótulo interno no CMS.
	 */
	name?: string;
	/**
	 * @title ID HTML
	 * @description Atributo id do elemento injetado (<style> ou <script>). Se vazio, deriva do nome.
	 */
	htmlId?: string;
	/**
	 * @title Configuração de exibição (matcher)
	 * @description Defina as condições de visibilidade do elemento
	 */
	matcherConfig?: {
		/**
		 * @description Se um dos matchers for verdadeiro, o elemento ficará visível.
		 */
		matchers?: (Periodo | PadraoDeURLRegex | ProdutoGrupo | Cluster | Categoria)[];
	};
	/**
	 * @title Tipo
	 * @default js
	 */
	type?: 'css' | 'js';
	/**
	 * @title URL (src)
	 * @description Link do arquivo .css ou .js (caminho relativo, absoluto ou protocol-relative). Quando preenchido, substitui o conteúdo inline.
	 */
	src?: string;
	/**
	 * @title Conteúdo
	 * @description CSS ou JavaScript inline. Usado apenas se URL estiver vazia. TypeScript e SASS/SCSS devem ser colados já compilados.
	 */
	content?: string;
	/**
	 * @title Ativo
	 * @default true
	 */
	active?: boolean;
	/**
	 * @title Atraso de execução (ms)
	 * @description Apenas para JavaScript. Tempo até o script ser injetado após o match.
	 * @default 0
	 */
	delay?: number;
}
/**
 * @title Período {{{start}}} — {{{end}}}
 * @description Se vazio, o elemento fica sempre visível. Caso contrário, só no intervalo informado.
 */
export interface Periodo {
	/**
	 * @default date
	 */
	matcherType?: 'date';
	/**
	 * @title Data de início (opcional)
	 * @format date-time
	 */
	start?: string;
	/**
	 * @title Data de fim (opcional)
	 * @format date-time
	 */
	end?: string;
}
/**
 * @title Padrão de URL {{{urlRegex}}}
 * @description Defina o padrão (regex) de URL onde o elemento deve ser exibido
 */
export interface PadraoDeURLRegex {
	/**
	 * @default url
	 */
	matcherType?: 'url';
	/**
	 * @title Regex da URL
	 */
	urlRegex?: string;
}
/**
 * @title Produto {{{value}}}
 * @description Exibe quando o produto for o grupo (productGroupID) informado.
 */
export interface ProdutoGrupo {
	/**
	 * @default product
	 */
	matcherType?: 'product';
	/**
	 * @title ID do produto
	 */
	value?: string;
}
/**
 * @title Cluster {{{value}}}
 * @description Defina o cluster onde o elemento deve ser exibido
 */
export interface Cluster {
	/**
	 * @default cluster
	 */
	matcherType?: 'cluster';
	/**
	 * @title ID do cluster
	 */
	value?: string;
}
/**
 * @title Categoria {{{id}}}
 * @description Defina a categoria onde o elemento deve ser exibido
 */
export interface Categoria {
	/**
	 * @default category
	 */
	matcherType?: 'category';
	/**
	 * @title ID da categoria
	 */
	id?: string;
}

// FastStore component types describe their internal runtime contract and may
// require fields that its CMS schema leaves optional. Keep that mismatch at
// this private bridge; Deco must only see the schema-derived Props above.
const FastStoreSection = CodePlayer as unknown as ComponentType<Props>;

export default function CodePlayerSection(props: Props) {
	return <FastStoreSection {...props} />;
}
