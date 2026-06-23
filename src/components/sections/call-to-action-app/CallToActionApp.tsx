import styles from '../app-torra-images.module.css';
import { RichText } from '../../ui/RichText';
import { Section, SectionProps, SectionSchema } from '../../ui/Section';
import { CALL_TO_ACTION_APP_MOCK } from './call-to-action-app.mock';

export interface CallToActionAppImage {
	src: string;
	width: number;
	height: number;
	href?: string;
	external?: boolean;
}

export interface CallToActionAppProps {
	sectionProps: SectionProps;
	mainImage: CallToActionAppImage;
	title?: string;
	description?: string;
	mainImageOnLeft?: boolean;
}

const CallToActionAppImageSchema: SchemaObject<CallToActionAppImage> = {
	type: 'object',
	title: 'Imagem',
	properties: {
		src: {
			type: 'string',
			title: 'Imagem',
			widget: { 'ui:widget': 'media-gallery' },
		},
		width: {
			type: 'number',
			title: 'Largura (px)',
		},
		height: {
			type: 'number',
			title: 'Altura (px)',
		},
		href: {
			type: 'string',
			title: 'Link',
		},
		external: {
			type: 'boolean',
			title: 'Abrir em nova aba',
		},
	},
	required: ['src', 'width', 'height'],
};

export const CallToActionApp = ({
	sectionProps,
	mainImage,
	description,
	mainImageOnLeft,
	title,
}: CallToActionAppProps) => {
	return (
		<Section {...sectionProps}>
			<div className="mx-auto flex max-w-[1220px] flex-col items-center justify-center gap-4 px-0 pb-4">
				<div
					data-main-image-on-left={mainImageOnLeft}
					className="relative flex w-full flex-col items-center justify-between lg:flex-row lg:items-start lg:data-[main-image-on-left=true]:flex-row-reverse"
				>
					<div className="flex w-full flex-col items-center lg:items-end">
						<div className="w-full">
							{title ? (
								<h2 className="text-secondary-700 font-lato text-neutral-0 mt-2 px-[15px] pb-4 text-4xl leading-tight font-extrabold lg:mt-[48px] lg:w-full lg:text-[45px]">
									<RichText content={title} />
								</h2>
							) : null}
							{description ? (
								<div
									className={`w-full max-w-fit px-[15px] py-4 ${
										mainImageOnLeft ? 'right-0' : 'left-0'
									}`}
								>
									<RichText
										content={description}
										className="text-neutral-1 font-lato [&_h3]:text-primary-700 text-sm leading-[23px] lg:text-base [&_h3]:text-[18px] [&_h3]:font-bold"
									/>
								</div>
							) : null}
						</div>
					</div>
					<img
						src={mainImage.src}
						width={mainImage.width}
						height={mainImage.height}
						alt=""
						className={styles.imageCut}
						loading="lazy"
						decoding="async"
					/>
				</div>
			</div>
		</Section>
	);
};

export const CallToActionAppSchema: SchemaObject<CallToActionAppProps> = {
	type: 'object',
	title: 'Call To Action App - Lojas Torra',
	default: CALL_TO_ACTION_APP_MOCK,
	properties: {
		sectionProps: SectionSchema,
		mainImage: {
			...CallToActionAppImageSchema,
			title: 'Imagem principal',
		},
		title: {
			type: 'string',
			title: 'Título',
			widget: { 'ui:widget': 'draftjs-rich-text' },
		},
		description: {
			type: 'string',
			title: 'Descrição',
			widget: { 'ui:widget': 'draftjs-rich-text' },
		},
		mainImageOnLeft: {
			type: 'boolean',
			title: 'Imagem principal na esquerda',
		},
	},
	required: ['mainImage'],
};
