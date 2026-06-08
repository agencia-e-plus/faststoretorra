import { Newsletter as NewsletterComponent, NewsletterProps } from './Newsletter';

export const Newsletter = (props: NewsletterProps) => {
	return <NewsletterComponent {...props} />;
};

export { NewsletterSchema } from './Newsletter';
