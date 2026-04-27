import { Footer as FooterComponent } from './Footer';
import type { FooterProps } from './Footer';
// import { FOOTER_MOCK } from './footer.mock';

export const Footer = (props: FooterProps) => {
	return <FooterComponent {...props} />;
};

export { FooterSchema } from './Footer';
