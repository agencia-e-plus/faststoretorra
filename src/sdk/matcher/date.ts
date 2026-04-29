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

export const DateSchema: SchemaObject<DateMatcherProps> = {
	type: 'object',
	title: 'Período',
	description: 'Se vazio, o elemento fica sempre visível. Caso contrário, só no intervalo informado.',
	properties: {
		matcherType: {
			type: 'string',
			enum: ['date'],
			default: 'date',
		},
		start: {
			title: 'Data de início (opcional)',
			type: 'string',
			widget: { 'ui:widget': 'date-time' },
		},
		end: {
			title: 'Data de fim (opcional)',
			type: 'string',
			widget: { 'ui:widget': 'date-time' },
		},
	},
};
