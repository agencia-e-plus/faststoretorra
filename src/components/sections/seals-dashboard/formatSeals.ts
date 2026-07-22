import { ProductCardSeal } from '../../common/product-card/seal';
import { MatcherConfig } from '../../../sdk/matcher';
import { capitalizeFirstLetter } from '../our-stores/our-stores-search';
import type { BodySeal, FormattedSeals } from './types';

type Matcher = NonNullable<MatcherConfig['matchers']>[number];

const TABLE_HEADER = [
	'Nome do Selo',
	'Cor do Texto',
	'Cor do Fundo',
	'Posicionamento',
	'Condição',
	'Agendamento',
	'Matcher URL',
];

export const formatDate = (dateString?: string) => {
	if (!dateString) return;

	const date = new Date(dateString);
	const pad = (num: number): string => (num < 10 ? '0' : '') + num;

	const day = pad(date.getDate());
	const month = pad(date.getMonth() + 1);
	const year = date.getFullYear();
	const hours = pad(date.getHours());
	const minutes = pad(date.getMinutes());

	return `${day}/${month}/${year} ${hours}:${minutes}`;
};

const getDateMatcher = (matchers?: Matcher[]) => matchers?.find((matcher) => matcher.matcherType === 'date');

const getUrlMatcher = (matchers?: Matcher[]) => matchers?.find((matcher) => matcher.matcherType === 'url');

const convertMatchersToConditions = (matchers?: Matcher[]) => {
	const conditionsMap: Record<string, string[]> = {};

	matchers?.forEach((matcher) => {
		if (
			matcher.matcherType === 'category' ||
			matcher.matcherType === 'cluster' ||
			matcher.matcherType === 'product'
		) {
			if (!conditionsMap[matcher.matcherType]) {
				conditionsMap[matcher.matcherType] = [];
			}
			const value = (matcher as { value?: string; id?: string }).value ?? (matcher as { id?: string }).id ?? '';
			conditionsMap[matcher.matcherType].push(String(value));
		}
	});

	return Object.keys(conditionsMap).map((key) => ({
		name: capitalizeFirstLetter(key),
		values: conditionsMap[key],
	}));
};

const formatSealBody = (seals: ProductCardSeal[]): BodySeal[] => {
	return seals.map((seal) => {
		const matchers = seal.matcherConfig?.matchers;
		const dateMatcher = getDateMatcher(matchers);
		const urlMatcher = getUrlMatcher(matchers);
		const background = seal.bgTransparent ? 'TRANSPARENT' : (seal.bgColor?.toUpperCase() ?? null);

		return {
			label: seal.label ?? null,
			color: seal.color?.toUpperCase() ?? null,
			background,
			position: seal.position?.toUpperCase() ?? null,
			conditions: convertMatchersToConditions(matchers),
			scheduling: {
				start: formatDate(dateMatcher && 'start' in dateMatcher ? dateMatcher.start : undefined) ?? '',
				end: formatDate(dateMatcher && 'end' in dateMatcher ? dateMatcher.end : undefined) ?? '',
			},
			matcherUrl: urlMatcher && 'urlRegex' in urlMatcher ? (urlMatcher.urlRegex ?? null) : null,
		};
	});
};

const convertToCSV = (data: BodySeal[]) => {
	const rows = data.map((seal) => [
		seal.label,
		seal.color,
		seal.background,
		seal.position,
		seal.conditions?.map((cond) => `${cond.name}: ${cond.values.join(', ')}`).join('; '),
		`${seal.scheduling?.start} - ${seal.scheduling?.end}`,
		seal.matcherUrl,
	]);

	return [TABLE_HEADER, ...rows].map((row) => row.join(';')).join('\n');
};

const generateDownloadUrl = (data: BodySeal[]) => {
	const csvData = convertToCSV(data);
	const blob = new Blob(['\uFEFF' + csvData], { type: 'text/csv;charset=utf-8;' });
	return URL.createObjectURL(blob);
};

export const formatSeals = (seals: ProductCardSeal[]): FormattedSeals => {
	const activeSeals = seals.filter((seal) => seal.showInPDP || seal.showInShelf);
	const inactiveSeals = seals.filter((seal) => !seal.showInPDP && !seal.showInShelf);

	const formattedActiveBody = formatSealBody(activeSeals);
	const formattedInactiveBody = formatSealBody(inactiveSeals);

	return {
		active: {
			header: TABLE_HEADER,
			body: formattedActiveBody,
			downloadUrl: generateDownloadUrl(formattedActiveBody),
		},
		inactive: {
			header: TABLE_HEADER,
			body: formattedInactiveBody,
			downloadUrl: generateDownloadUrl(formattedInactiveBody),
		},
	};
};

export const filterSeals = (seals: ProductCardSeal[], searchTerm: string): ProductCardSeal[] => {
	if (!searchTerm) return seals;

	return seals.filter((seal) => {
		const matchers = seal.matcherConfig?.matchers ?? [];
		const dateMatcher = getDateMatcher(matchers);
		const urlMatcher = getUrlMatcher(matchers);

		const labelMatch = seal.label?.toLowerCase().includes(searchTerm);
		const positionMatch = seal.position?.toLowerCase().includes(searchTerm);
		const colorMatch = seal.color?.toLowerCase().includes(searchTerm);
		const backgroundMatch = seal.bgColor?.toLowerCase().includes(searchTerm);
		const conditionsMatch = matchers.some((matcher) => {
			const ref =
				('value' in matcher && matcher.value) || ('id' in matcher && (matcher as { id?: string }).id) || '';
			return ref.toString().toLowerCase().includes(searchTerm);
		});
		const schedulingMatch =
			formatDate(dateMatcher && 'start' in dateMatcher ? dateMatcher.start : undefined)?.includes(searchTerm) ||
			formatDate(dateMatcher && 'end' in dateMatcher ? dateMatcher.end : undefined)?.includes(searchTerm);
		const urlMatch =
			urlMatcher && 'urlRegex' in urlMatcher ? urlMatcher.urlRegex?.toLowerCase().includes(searchTerm) : false;

		return (
			labelMatch ||
			positionMatch ||
			colorMatch ||
			backgroundMatch ||
			conditionsMatch ||
			schedulingMatch ||
			urlMatch
		);
	});
};
