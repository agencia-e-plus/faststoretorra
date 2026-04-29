import { Matcher } from '.';

export interface UrlMatcherProps {
	matcherType: 'url';
	urlRegex?: string;
}

export const urlMatcher: Matcher<UrlMatcherProps> = ({ urlRegex }, context) => {
	if (!urlRegex) return true;

	const regex = new RegExp(urlRegex);

	return regex.test(context.currentUrl);
};

export const UrlSchema: SchemaObject<UrlMatcherProps> = {
	type: 'object',
	title: 'Padrão de URL (regex)',
	description: 'Defina o padrão (regex) de URL onde o elemento deve ser exibido',
	properties: {
		matcherType: {
			type: 'string',
			enum: ['url'],
			default: 'url',
		},
		urlRegex: {
			title: 'Regex da URL',
			type: 'string',
		},
	},
};
