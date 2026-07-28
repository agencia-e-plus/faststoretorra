/**
 * Hand-written CMS section bridge. Unlike the sibling adapters in this
 * directory, this one is NOT generated from cms/faststore/sections.json —
 * Header's schema comes straight from its own TypeScript `HeaderProps`
 * (src/components/sections/header/Header.tsx), inferred by blocks-cli.
 * Do not add this file back to cms/faststore/sections.ts.
 */
import type { ComponentType } from 'react';

import { Header, type HeaderProps } from '../components/sections/header';

const FastStoreSection = Header as unknown as ComponentType<HeaderProps>;

export default function HeaderSection(props: HeaderProps) {
	return <FastStoreSection {...props} />;
}
