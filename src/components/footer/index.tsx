import { Footer as FooterComponent } from './Footer';
import type { FooterProps } from './Footer';
import { FOOTER_MOCK } from './footer.mock';

export const Footer = (props: FooterProps) => {
	void props;
	return <FooterComponent {...FOOTER_MOCK} />;
};

export { FooterSchema } from './Footer';
