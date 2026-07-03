import Link from 'next/link';
import { useGlobalConfig } from '../../../hooks/useGlobalConfig';
import { Icon } from '../../ui/Icon';
import { Logo } from '../../ui/Logo';
import { Section, SectionProps, SectionSchema } from '../../ui/Section';

const LOGO_WIDTH = 100;
const LOGO_HEIGHT = 70;

export interface DashboardHeaderProps {
	sectionProps: SectionProps;
}

export const DashboardHeader = ({ sectionProps }: DashboardHeaderProps) => {
	const logoImage = useGlobalConfig((state) => state.logo?.image);

	return (
		<Section {...sectionProps} className="bg-info-100 w-full">
			<div className="mx-auto flex max-w-[1366px] items-center px-6 xl:px-0">
				<div className="flex grow justify-center">
					{logoImage ? (
						<Logo image={{ ...logoImage, width: LOGO_WIDTH, height: LOGO_HEIGHT }} goToHome />
					) : null}
				</div>

				<div className="ml-auto">
					<Link href="/dashboard" className="flex items-center">
						<Icon id="Return" width={22} height={22} className="mr-2" />
						<span className="font-inter hidden text-sm font-medium text-white md:block">
							Voltar ao Dashboard
						</span>
					</Link>
				</div>
			</div>
		</Section>
	);
};

export const DashboardHeaderSchema: SchemaObject<DashboardHeaderProps> = {
	type: 'object',
	title: 'Dashboard Header - Lojas Torra',
	properties: {
		sectionProps: SectionSchema,
	},
};
