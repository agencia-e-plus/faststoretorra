import { useEffect, useMemo, useState } from 'react';
import { useDevice } from '../../../../hooks/useDevice';
import { useGlobalConfig } from '../../../../hooks/useGlobalConfig';
import { formatUrl } from '../../../../utils/formatUrl';
import { Icon } from '../../../ui/Icon';
import { Select } from '../../../ui/Select';
import { Section, SectionProps, SectionSchema } from '../../../ui/Section';
import { MENU_MOCK } from './institutional-menu.mock';

export type InstitutionalLink = {
	url: string;
	label: string;
};

export interface InstitutionalMenuProps {
	sectionProps: SectionProps;
}

function useClientPathname(): string | null {
	const [pathname, setPathname] = useState<string | null>(() =>
		typeof window === 'undefined' ? null : window.location.pathname,
	);

	useEffect(() => {
		const read = () => setPathname(window.location.pathname);
		read();
		window.addEventListener('popstate', read);
		return () => window.removeEventListener('popstate', read);
	}, []);

	return pathname;
}

type InstitutionalMenuLinksProps = {
	institutionalLinks: InstitutionalLink[];
	formattedUrl: string;
};

const InstitutionalMenuDesktop = ({ institutionalLinks, formattedUrl }: InstitutionalMenuLinksProps) => (
	<ul className="flex list-none flex-wrap items-center justify-center gap-[10px] py-[27px]">
		{institutionalLinks.map((item) => {
			const formattedLink = formatUrl(item.url);
			const isActive = formattedUrl === formattedLink;

			return (
				<li key={item.url} className="w-[250px]">
					<a
						href={item.url}
						className={`group border-neutral-4 flex w-full items-center justify-center border duration-300 ease-out ${
							isActive
								? 'bg-primary-700 text-white'
								: 'text-neutral-0 hover:bg-primary-700 bg-white hover:text-white'
						}`}
					>
						<div
							className={`bg-primary-700 min-h-full w-[10px] max-w-0 duration-300 ease-out group-hover:max-w-[6px] ${
								isActive ? 'max-w-[6px]' : ''
							}`}
						/>
						<span className="py-[10px] pl-[18px] leading-normal duration-300 ease-out">{item.label}</span>
					</a>
				</li>
			);
		})}
	</ul>
);

type InstitutionalMenuMobileProps = {
	institutionalLinks: InstitutionalLink[];
	currentLabel?: string;
};

const InstitutionalMenuMobile = ({ institutionalLinks, currentLabel }: InstitutionalMenuMobileProps) => (
	<Select
		checked
		title={
			<div className="bg-primary-700 mx-auto line-clamp-1 flex h-full w-full max-w-[300px] items-center justify-between gap-x-3 px-[18px] py-[10px] text-lg font-bold text-ellipsis whitespace-nowrap text-white">
				{currentLabel}
				<Icon
					id="Arrow"
					width={17}
					height={8}
					className="text-white transition-transform group-focus-within:rotate-180"
				/>
			</div>
		}
	>
		<Select.Options
			activeId=""
			className="top-full"
			subClass="scroll scrollbar max-h-[160px] mx-auto w-full max-w-[300px] bg-transparent group-focus-within:overflow-y-auto"
		>
			<div className="flex flex-col text-sm font-bold">
				{institutionalLinks.map((item) => (
					<a
						key={item.url}
						href={item.url}
						className="border-neutral-4 text-neutral-0 hover:bg-primary-700 bg-white py-[10px] pl-[18px] hover:text-white"
					>
						{item.label}
					</a>
				))}
			</div>
		</Select.Options>
	</Select>
);

export const InstitutionalMenu = (props: InstitutionalMenuProps) => {
	const { sectionProps } = props;
	const { institutionalLinks = [] } = useGlobalConfig();
	const { isMobile } = useDevice();
	const pathname = useClientPathname();

	const formattedUrl = pathname ? formatUrl(pathname) : '';

	const currentInstitutional = useMemo(
		() => institutionalLinks.find((item) => item.url === `/institucional/${formattedUrl}`),
		[institutionalLinks, formattedUrl],
	);

	if (!institutionalLinks.length) {
		return null;
	}

	return (
		<Section {...sectionProps}>
			<div className="bg-neutral-4 w-full py-6">
				<div className="mx-auto w-full max-w-[1220px] px-5">
					{isMobile ? (
						<InstitutionalMenuMobile
							institutionalLinks={institutionalLinks}
							currentLabel={currentInstitutional?.label}
						/>
					) : (
						<InstitutionalMenuDesktop institutionalLinks={institutionalLinks} formattedUrl={formattedUrl} />
					)}
				</div>
			</div>
		</Section>
	);
};

export const InstitutionalMenuSchema: SchemaObject<InstitutionalMenuProps> = {
	type: 'object',
	title: 'Institutional Menu - Lojas Torra',
	default: MENU_MOCK,
	properties: {
		sectionProps: SectionSchema,
	},
};
