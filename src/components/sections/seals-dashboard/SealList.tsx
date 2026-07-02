import { Icon } from '../../ui/Icon';
import type { BodySeal, FormattedSeals } from './types';

const headerKeyMap: Record<string, keyof BodySeal> = {
	'Nome do Selo': 'label',
	'Cor do Texto': 'color',
	'Cor do Fundo': 'background',
	Posicionamento: 'position',
	Condição: 'conditions',
	Agendamento: 'scheduling',
	'Matcher URL': 'matcherUrl',
};

interface TableProps {
	title: string;
	header: string[];
	body: BodySeal[];
	downloadUrl: string;
	labelDownload: string;
}

const RowScheduling = ({ scheduling }: { scheduling: BodySeal['scheduling'] }) => {
	return (
		<div className="relative table-cell min-w-[250px] px-4 pt-4 pb-3 align-middle">
			<span className="flex flex-col">
				<span className="text-grey-102 text-sm">
					<strong className="font-semibold">Inicial:</strong> {scheduling?.start}
				</span>
				<span className="text-grey-102 text-sm">
					<strong className="font-semibold">Final:</strong> {scheduling?.end}
				</span>
			</span>
		</div>
	);
};

const RowConditions = ({ conditions }: Pick<BodySeal, 'conditions'>) => {
	return (
		<div className="relative table-cell max-w-[250px] min-w-[250px] px-4 pt-4 pb-3 align-middle break-words lg:max-w-[170px] lg:min-w-0">
			{conditions?.length === 0 && <span className="text-grey-102" />}
			{conditions?.map((condition, conditionIndex) => (
				<div key={`${condition.name}-${conditionIndex}`} className="text-grey-102">
					<span className="inline font-bold">{condition.name}:&nbsp;</span>
					{condition.values.map((value, index) => (
						<span key={`${value}-${index}`}>
							<span className="inline font-normal">{value}</span>
							{index < condition.values.length - 1 && <span className="inline">, </span>}
						</span>
					))}
				</div>
			))}
		</div>
	);
};

const RowLabel = ({ label, color, background }: Pick<BodySeal, 'label' | 'background' | 'color'>) => {
	const textColor = !color ? '#767676' : color;

	return (
		<div className="relative table-cell px-4 pt-4 pb-3 align-middle">
			<span
				className="text-grey-102 flex max-w-max px-2 py-1 whitespace-nowrap"
				style={{ color: textColor, background: background ?? undefined }}
			>
				{label}
			</span>
		</div>
	);
};

const RowColor = ({ color }: Pick<BodySeal, 'color'>) => {
	const textColor = color?.toLocaleLowerCase() === '#ffffff' || !color ? '#767676' : '#FFFFFF';

	return (
		<div className="relative table-cell min-w-[130px] px-4 pt-4 pb-3 align-middle">
			<span
				className="text-grey-102 mx-auto flex max-w-[72px] justify-center rounded-md px-2 py-1 text-[12px] font-medium"
				style={{ color: textColor, background: color ?? undefined }}
			>
				{color}
			</span>
		</div>
	);
};

const RowBackground = ({ color, background }: Pick<BodySeal, 'color' | 'background'>) => {
	const textColor = !color ? '#767676' : color;

	return (
		<div className="relative table-cell min-w-[130px] px-4 pt-4 pb-3 align-middle">
			<span
				className="text-grey-102 mx-auto flex max-w-[72px] justify-center rounded-md px-2 py-1 text-[12px] font-bold"
				style={{ color: textColor, background: background ?? undefined }}
			>
				{background}
			</span>
		</div>
	);
};

const RowMatcherUrl = ({ matcherUrl }: Pick<BodySeal, 'matcherUrl'>) => {
	if (!matcherUrl) {
		return (
			<div className="relative table-cell max-w-[250px] min-w-[250px] px-4 pt-4 pb-3 align-middle lg:max-w-[170px] lg:min-w-0">
				<span className="text-grey-102 flex max-w-max px-2 py-1" />
			</div>
		);
	}

	return (
		<div className="relative table-cell max-w-[250px] min-w-[250px] px-4 pt-4 pb-3 align-middle break-words lg:max-w-[170px] lg:min-w-0">
			<span className="flex items-center">
				<Icon id="LinkProductAnalysis" width={16} height={16} className="mr-2 shrink-0" />
				<span className="text-grey-102 line-clamp-2 max-h-[32px] overflow-hidden leading-4">{matcherUrl}</span>
			</span>
		</div>
	);
};

const Table = ({ title, header, body, downloadUrl, labelDownload }: TableProps) => {
	if (!body.length) return null;

	return (
		<section className="font-inter mx-auto w-full max-w-[1310px]">
			<div className="flex items-start justify-between">
				<h2 className="text-info-100 mb-5 font-bold uppercase">{title}</h2>
				<div className="group flex items-center">
					<a href={downloadUrl} className="hidden items-center lg:flex">
						<Icon id="DownloadApp" width={24} height={24} className="mr-2" />
						<span className="font-inter text-sm font-medium text-blue-600 group-hover:underline">
							{labelDownload}
						</span>
					</a>
					<a href={downloadUrl} className="flex items-center lg:hidden">
						<Icon id="DownloadApp" width={24} height={24} className="mr-2" />
						<span className="font-inter text-sm font-medium text-blue-600 group-hover:underline">
							Baixar todos os selos
						</span>
					</a>
				</div>
			</div>
			<div className="w-full overflow-auto">
				<div className="seals-table table w-full">
					<div className="table-header-group">
						<div className="bg-info-100 table-row">
							{header.map((col) => {
								const key = headerKeyMap[col];
								const isColor = key === 'color';
								const isBackground = key === 'background';

								return (
									<div
										key={col}
										className={`relative table-cell pt-3 pb-2 align-middle text-sm font-bold text-white first:rounded-tl-md last:rounded-tr-md ${isColor || isBackground ? 'px-0' : 'px-4'}`}
									>
										<span
											className={`border-grey-103 flex whitespace-nowrap ${isColor || isBackground ? 'justify-center' : 'justify-start'}`}
										>
											{col}
										</span>
									</div>
								);
							})}
						</div>
					</div>
					<div className="table-row-group">
						{body.map((row, rowIndex) => (
							<div key={`${row.label}-${rowIndex}`} className="odd:bg-grey-50 even:bg-grey-101 table-row">
								{header.map((col) => {
									const key = headerKeyMap[col];

									if (key === 'scheduling') {
										return <RowScheduling key={col} scheduling={row.scheduling} />;
									}
									if (key === 'conditions') {
										return <RowConditions key={col} conditions={row.conditions} />;
									}
									if (key === 'label') {
										return (
											<RowLabel
												key={col}
												label={row.label}
												background={row.background}
												color={row.color}
											/>
										);
									}
									if (key === 'color') return <RowColor key={col} color={row.color} />;
									if (key === 'background') {
										return (
											<RowBackground key={col} color={row.color} background={row.background} />
										);
									}
									if (key === 'matcherUrl') {
										return <RowMatcherUrl key={col} matcherUrl={row.matcherUrl} />;
									}

									return (
										<div
											key={col}
											className="relative table-cell min-w-[130px] px-4 pt-4 pb-3 align-middle"
										>
											<span className="text-grey-102 flex px-2 py-1">{row[key]}</span>
										</div>
									);
								})}
							</div>
						))}
					</div>
				</div>
			</div>
		</section>
	);
};

export interface SealListProps {
	filteredSeals: FormattedSeals;
}

export const SealList = ({ filteredSeals }: SealListProps) => {
	if (!filteredSeals.active.body.length && !filteredSeals.inactive.body.length) {
		return (
			<section className="font-inter mx-auto w-full max-w-[1310px]">
				<h2 className="text-info-100 mb-5 text-center font-bold uppercase">Nenhum resultado encontrado...</h2>
			</section>
		);
	}

	return (
		<div className="flex flex-col gap-y-9">
			<Table
				title="Selos ativos"
				header={filteredSeals.active.header}
				body={filteredSeals.active.body}
				downloadUrl={filteredSeals.active.downloadUrl}
				labelDownload="Baixar todos os selos ativos"
			/>
			<Table
				title="Selos inativos"
				header={filteredSeals.inactive.header}
				body={filteredSeals.inactive.body}
				downloadUrl={filteredSeals.inactive.downloadUrl}
				labelDownload="Baixar todos os selos inativos"
			/>
		</div>
	);
};
