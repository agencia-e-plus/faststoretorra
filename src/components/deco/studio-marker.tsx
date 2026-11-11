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
 */
import { Component, type ComponentType } from 'react';
import { findDOMNode } from 'react-dom';

export const studioManifestKey = (section: string): string => `site/sections/${section}.tsx`;

export function withStudioMarker<P extends object>(Section: ComponentType<P>, section: string): ComponentType<P> {
	const key = studioManifestKey(section);
	class StudioMarkedSection extends Component<P> {
		static displayName = `StudioMarked(${section})`;

		componentDidMount(): void {
			this.mark();
		}

		componentDidUpdate(): void {
			this.mark();
		}

		mark(): void {
			try {
				// eslint-disable-next-line react/no-find-dom-node
				const node = findDOMNode(this);
				if (node instanceof Element && node.getAttribute('data-manifest-key') !== key) {
					node.setAttribute('data-manifest-key', key);
				}
			} catch {
				// An unmounted or text-only section has no element to mark.
			}
		}

		render() {
			return <Section {...this.props} />;
		}
	}
	return StudioMarkedSection;
}
