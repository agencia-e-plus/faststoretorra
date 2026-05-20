import { Footer as FooterComponent } from './Footer';
import type { FooterProps } from './Footer';

export const Footer = (props: FooterProps) => {
	return <FooterComponent {...props} />;
};

export { FooterSchema } from './Footer';
