import { useGlobalConfig } from '../../../hooks/useGlobalConfig';
import { Image } from '../../ui/Image';
import { RichText } from '../../ui/RichText';

export interface FooterBrandStripProps {
	seo: string;
}

export const FooterBrandStrip = (props: FooterBrandStripProps) => {
	const { seo } = props;
	const { logo } = useGlobalConfig();
	const image = logo?.image;

	return (
		<div className="bg-neutral-5 flex flex-col items-center gap-6 px-5 pt-8 pb-6 md:pb-10">
			{image ? (
				<Image
					src={image.src}
					alt={image.alt ?? 'Logo das lojas Torra'}
					width={image.width ?? 180}
					height={image.height ?? 83}
					className="h-auto w-auto max-w-48"
					unoptimized
				/>
			) : null}
			<div>
				<RichText
					content={seo}
					className="font-lato text-neutral-1 mb-2 max-w-fit text-center [&_p]:text-sm [&_strong]:text-lg"
				/>
			</div>
		</div>
	);
};
