/**
 * What Studio's site editor needs to find a section in the page: Blocks v8's wireframe module
 * outlines and selects the outermost `[data-manifest-key]` elements and aligns them, by key and
 * order, with the page's saved sections. The key is the saved type (`site/sections/Header.tsx`).
 *
 * FastStore renders the sections (RenderSections), and each section's root element is its own
 * markup, so the key is set on that root element after it mounts, through React's
 * `findDOMNode` (React 18, which FastStore pins): no wrapper element and nothing in the server
 * HTML changes, so layout, sticky headers and the HTML caches are untouched. A dynamic section is
 * marked by its loaded component (src/components/index.tsx), so the key lands on the section, not
 * on its loading placeholder.
 *
 * A section can swap its root element without re-rendering this wrapper (a shelf shows a loader
 * until its products arrive), or render nothing at first: the parent element is watched for the
 * swap, and a section with no element yet is looked at again a few times, backing off. A root that
 * draws no box (`display: contents`, as EmailCapture's) passes the key to its first child that
 * does, so the editor has something to outline.
 *
 * `findDOMNode` is gone in React 19: if FastStore ever moves there, the markers stop and the
 * console says so once (sections then need the key on their own root element, server-rendered).
 */
import { Component, type ComponentType } from 'react';
import { findDOMNode } from 'react-dom';

export const studioManifestKey = (section: string): string => `site/sections/${section}.tsx`;

const MANIFEST_KEY = 'data-manifest-key';
/** Looks for the element of a section that rendered none yet: 0.25 s, then doubling, about a minute in all. */
const RETRY_FIRST_MS = 250;
const RETRIES = 8;

let warned = false;
function warnOnce(error: unknown): void {
	if (warned) return;
	warned = true;
	console.warn("[deco] Studio's section markers are off: React's findDOMNode is unavailable here.", error);
}

const displayOf = (element: Element): string =>
	typeof getComputedStyle === 'function' ? getComputedStyle(element).display : '';

/**
 * The element that carries the key: `node`, or, when it draws no box (`display: contents`), its
 * first shown child that does (a popup that is closed has none: the key stays on `node`).
 */
function boxOf(node: Element, depth = 0): Element {
	if (depth > 4 || displayOf(node) !== 'contents') return node;
	for (const child of Array.from(node.children)) {
		const display = displayOf(child);
		if (display === 'none') continue;
		return display === 'contents' ? boxOf(child, depth + 1) : child;
	}
	return node;
}

export function withStudioMarker<P extends object>(Section: ComponentType<P>, section: string): ComponentType<P> {
	const key = studioManifestKey(section);
	class StudioMarkedSection extends Component<P> {
		static displayName = `StudioMarked(${section})`;

		private observer: MutationObserver | null = null;
		private observed: Element | null = null;
		private observedRoot: Element | null = null;
		private retry: ReturnType<typeof setTimeout> | null = null;
		private retries = 0;
		private unmounted = false;

		componentDidMount(): void {
			this.mark();
		}

		componentDidUpdate(): void {
			this.mark();
		}

		componentWillUnmount(): void {
			this.unmounted = true;
			this.observer?.disconnect();
			if (this.retry) clearTimeout(this.retry);
		}

		mark(): void {
			if (this.unmounted) return;
			let node: Element | Text | null = null;
			try {
				if (typeof findDOMNode !== 'function') throw new Error('findDOMNode is not a function');
				// eslint-disable-next-line react/no-find-dom-node
				node = findDOMNode(this);
			} catch (error) {
				warnOnce(error);
				return;
			}
			if (!(node instanceof Element)) {
				this.lookAgain();
				return;
			}
			const target = boxOf(node);
			if (target !== node && node.getAttribute(MANIFEST_KEY) === key) node.removeAttribute(MANIFEST_KEY);
			if (target.getAttribute(MANIFEST_KEY) !== key) target.setAttribute(MANIFEST_KEY, key);
			// The parent shows a swapped root; a boxless root's own children show its box come and go.
			const parent = node.parentElement;
			const boxless = displayOf(node) === 'contents' ? node : null;
			if (
				(parent !== this.observed || boxless !== this.observedRoot) &&
				typeof MutationObserver !== 'undefined'
			) {
				this.observer?.disconnect();
				this.observer = new MutationObserver(() => this.mark());
				if (parent) this.observer.observe(parent, { childList: true });
				if (boxless) this.observer.observe(boxless, { childList: true });
				this.observed = parent;
				this.observedRoot = boxless;
			}
		}

		lookAgain(): void {
			if (this.retry || this.retries >= RETRIES) return;
			const delay = RETRY_FIRST_MS * 2 ** this.retries++;
			this.retry = setTimeout(() => {
				this.retry = null;
				this.mark();
			}, delay);
		}

		render() {
			return <Section {...this.props} />;
		}
	}
	return StudioMarkedSection;
}
