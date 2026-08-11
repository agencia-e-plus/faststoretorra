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
