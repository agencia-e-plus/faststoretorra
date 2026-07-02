import { useEffect, useMemo, useState } from 'react';
import { useGlobalConfig } from '../../../hooks/useGlobalConfig';
import { Section, SectionProps, SectionSchema } from '../../ui/Section';
import { filterSeals, formatSeals } from './formatSeals';
import { SealList } from './SealList';
import { SealSearch } from './SealSearch';
import { SEALS_DASHBOARD_MOCK } from './seals-dashboard.mock';
import type { FormattedSeals } from './types';

export interface SealsDashboardProps {
	sectionProps: SectionProps;
}

export const SealsDashboard = ({ sectionProps }: SealsDashboardProps) => {
	const seals = useGlobalConfig((state) => state.seals) ?? [];
	const [searchTerm, setSearchTerm] = useState('');
	const [filteredSeals, setFilteredSeals] = useState<FormattedSeals>(() => formatSeals(seals));

	const filteredSource = useMemo(() => filterSeals(seals, searchTerm), [seals, searchTerm]);

	useEffect(() => {
		setFilteredSeals(formatSeals(filteredSource));
	}, [filteredSource]);

	return (
		<Section {...sectionProps}>
			<div className="px-6">
				<SealSearch onSearch={setSearchTerm} />
				<div className="mb-10" />
				<SealList filteredSeals={filteredSeals} />
			</div>
		</Section>
	);
};

export const SealsDashboardSchema: SchemaObject<SealsDashboardProps> = {
	type: 'object',
	title: 'Seals Dashboard - Lojas Torra',
	default: SEALS_DASHBOARD_MOCK,
	properties: {
		sectionProps: SectionSchema,
	},
};
