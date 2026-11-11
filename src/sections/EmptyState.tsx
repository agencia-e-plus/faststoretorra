/**
 * Deco section for FastStore's native `EmptyState` (404, 500 and login pages). The exported
 * `Props` interface IS the CMS schema; it mirrors `@faststore/core`'s
 * `cms/faststore/components/cms_component__emptystate.jsonc`. FastStore renders the section
 * itself (src/server/deco-cms-adapter.ts hands it `{ $componentKey: 'EmptyState', data }`),
 * so the default export below is never rendered.
 */

/**
 * @title Empty State
 * @description Empty State configuration
 */
export interface Props {
	/**
	 * @title Title
	 */
	title?: string;
	/**
	 * @title Title Icon
	 */
	titleIcon?: {
		/**
		 * @title Icon
		 * @default CircleWavyWarning
		 */
		icon?: 'CircleWavyWarning';
		/**
		 * @title Alternative Label
		 */
		alt?: string;
	};
	/**
	 * @title Subtitle
	 */
	subtitle?: string;
	/**
	 * @title Show loader?
	 * @default false
	 */
	showLoader?: boolean;
	/**
	 * @title Error state used for shown errorId and fromUrl properties in 500 and 404 pages
	 */
	errorState?: {
		/**
		 * @title errorId used in 500 and 404 pages
		 */
		errorId?: {
			/**
			 * @title Show errorId in the end of message?
			 */
			show?: boolean;
			/**
			 * @title Description shown before the errorId
			 */
			description?: string;
		};
		/**
		 * @title fromUrl used in 500 and 404 pages
		 */
		fromUrl?: {
			/**
			 * @title Show fromUrl in the end of message?
			 */
			show?: boolean;
			/**
			 * @title Description shown before the fromUrl
			 */
			description?: string;
		};
	};
}

export default function EmptyStateSection(_props: Props) {
	return null;
}
