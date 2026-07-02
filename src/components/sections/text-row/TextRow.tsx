import { useId } from 'react';

import { Icon } from '../../ui/Icon';
import { Section, SectionProps, SectionSchema } from '../../ui/Section';
import { TEXT_ROW_MOCK } from './text-row.mock';

export interface TextRowProps {
	sectionProps: SectionProps;
	texts: string[];
}

const TextItem = ({ item }: { item: string }) => (
	<>
		<span className="font-lato text-xl font-bold whitespace-nowrap text-white">{item}</span>
		<Icon id="Ellipse" width={6} height={6} className="mr-[25px] text-white group-last:hidden" />
	</>
);

export const TextRow = ({ sectionProps, texts }: TextRowProps) => {
	const id = useId().replace(/:/g, '');

	const WIDTH = `${100}px`;

	const classes = {
		infiniteSlider: `infinite-slider--${id}`,
		fades: `infinite-slider--${id}--fades`,
	};

	return (
		<Section {...sectionProps}>
			<style
				dangerouslySetInnerHTML={{
					__html: `
            .${classes.infiniteSlider} {
                animation: infinite-slider--${id} 50s linear infinite;
            }

            @keyframes ${classes.infiniteSlider} {
                0%   { transform: translateX(0); }
                100% { transform: translateX(calc(-${WIDTH} * ${texts.length})); }
            }
        `,
				}}
			/>

			<div className="bg-secondary-700 w-full py-[13px]">
				<div className="justify-content mx-auto flex w-full max-w-[1220px] overflow-hidden px-5 xl:px-0">
					{texts.map((item, index) => (
						<div key={`desktop-${item}-${index}`} className="group hidden items-center gap-[25px] xl:flex">
							<TextItem item={item} />
						</div>
					))}

					<div className={`relative overflow-hidden xl:hidden ${classes.fades}`}>
						<ul className={`${classes.infiniteSlider} flex transform-gpu items-center gap-x-[13px]`}>
							{texts.map((item, index) => (
								<li key={`mobile-${item}-${index}`} className="group flex items-center gap-[25px]">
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

export const TextRowSchema: SchemaObject<TextRowProps> = {
	type: 'object',
	title: 'Text Row - Lojas Torra',
	default: TEXT_ROW_MOCK,
	properties: {
		sectionProps: SectionSchema,
		texts: {
			type: 'array',
			title: 'Textos',
			items: {
				type: 'string',
				title: 'Texto',
			},
		},
	},
	required: ['texts'],
};
