import { Icon } from '../../ui/Icon';
import { Section, SectionProps } from '../../ui/Section';

export interface TextRowProps {
	sectionProps: SectionProps;
	texts: string[];
}

const TextItem = ({ item }: { item: string }) => (
	<>
		<span className="font-lato text-xl font-bold whitespace-nowrap text-white">{item}</span>
		<Icon id="Ellipse" width={6} height={6} className="mr-6 text-white group-last:hidden" />
	</>
);

export const TextRow = ({ sectionProps, texts }: TextRowProps) => {
	return (
		<Section {...sectionProps}>
			<div className="bg-secondary-700 w-full py-3">
				<div className="mx-auto flex w-full max-w-7xl overflow-hidden px-5 xl:px-0">
					{texts.map((item, index) => (
						<div key={`desktop-${item}-${index}`} className="group hidden items-center gap-6 xl:flex">
							<TextItem item={item} />
						</div>
					))}

					<div className="relative overflow-x-auto overscroll-x-contain xl:hidden">
						<ul className="flex snap-x snap-mandatory items-center gap-x-3">
							{texts.map((item, index) => (
								<li
									key={`mobile-${item}-${index}`}
									className="group flex shrink-0 snap-start items-center gap-6"
								>
									<TextItem item={item} />
								</li>
							))}
						</ul>
					</div>
				</div>
			</div>
		</Section>
	);
};
