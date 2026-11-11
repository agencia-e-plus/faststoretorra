/**
 * Deco Studio's bridge (`@decocms/nextjs`'s `StudioBridge`, v8 only): mounts the Studio channel,
 * through which Studio loads its own editor modules into the page when it frames it (from its
 * production or staging origin only), and shows a save through the router (here the Pages
 * Router's adapter: a reload, or a client-side navigation when the draft pointer changed) rather
 * than by swapping the document. Not framed, it does nothing. FastStore owns the document, so the
 * bridge rides the global sections: the adapter (src/server/deco-cms-adapter.ts) appends this
 * section to them on every page, server-rendered. It renders two inline scripts and no markup.
 *
 * Imported from `@decocms/nextjs/studio-bridge`, a subpath patches/ adds: the package root also
 * loads React 19 APIs, and FastStore runs React 18.
 */
import { StudioBridge } from '@decocms/nextjs/studio-bridge';

/** The Studio site (src/server/deco-cms-options.ts `DECO_CMS_SITE`). */
const DECO_CMS_SITE = 'faststoretorra';

export function DecoStudio() {
	// v7's "." shortcut stays off: visitors on the storefront never open the editor.
	return <StudioBridge site={DECO_CMS_SITE} editShortcut={false} />;
}

export default DecoStudio;
