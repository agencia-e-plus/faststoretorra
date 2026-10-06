/**
 * Deco section for FastStore's native `Children` slot of the global sections page: where
 * FastStore renders the current page's own sections between the global ones. It has no
 * settings. FastStore renders it itself (src/server/deco-cms-adapter.ts hands it
 * `{ $componentKey: 'Children', data: {} }`), so the default export below is never rendered.
 */

/**
 * @title Children
 * @description Where the page's own sections render, between the global sections.
 */
export interface Props {}

export default function ChildrenSection(_props: Props) {
	return null;
}
