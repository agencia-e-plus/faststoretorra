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
 * swap, and a section with no element yet is looked at again a few times, backing off.
 */
import { Component, type ComponentType } from 'react';
import { findDOMNode } from 'react-dom';

export const studioManifestKey = (section: string): string => `site/sections/${section}.tsx`;

const MANIFEST_KEY = 'data-manifest-key';
/** Looks for the element of a section that rendered none yet: 0.25 s, then doubling, about a minute in all. */
const RETRY_FIRST_MS = 250;
const RETRIES = 8;

export function withStudioMarker<P extends object>(Section: ComponentType<P>, section: string): ComponentType<P> {
	const key = studioManifestKey(section);
	class StudioMarkedSection extends Component<P> {
		static displayName = `StudioMarked(${section})`;

		private observer: MutationObserver | null = null;
		private observed: Element | null = null;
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
				// eslint-disable-next-line react/no-find-dom-node
				node = findDOMNode(this);
			} catch {
				return;
			}
			if (!(node instanceof Element)) {
				this.lookAgain();
				return;
			}
			if (node.getAttribute(MANIFEST_KEY) !== key) node.setAttribute(MANIFEST_KEY, key);
			const parent = node.parentElement;
			if (parent && parent !== this.observed && typeof MutationObserver !== 'undefined') {
				this.observer?.disconnect();
				this.observer = new MutationObserver(() => this.mark());
				this.observer.observe(parent, { childList: true });
				this.observed = parent;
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
