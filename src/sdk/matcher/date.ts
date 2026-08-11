import { Matcher } from '.';

export interface DateMatcherProps {
	matcherType: 'date';
	start?: string;
	end?: string;
}

export const dateMatcher: Matcher<DateMatcherProps> = ({ start, end }) => {
	const startDate = new Date(start ?? 0).getTime();
	const endDate = new Date(end ?? 0).getTime();
	const now = Date.now();

	const hasStarted = !start || now >= startDate;
	const hasEnded = !end || now < endDate;
	return hasStarted && hasEnded;
};
