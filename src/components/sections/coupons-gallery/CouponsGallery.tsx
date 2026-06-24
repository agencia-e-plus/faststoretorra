import { RichText } from '../../ui/RichText';
import { Section, SectionProps, SectionSchema } from '../../ui/Section';
import { CouponCard, CouponCardProps, CouponCardSchema } from './CouponCard';
import { COUPONS_GALLERY_MOCK } from './coupons-gallery.mock';

export interface CouponsGalleryProps {
	sectionProps: SectionProps;
	title?: string;
	coupons: CouponCardProps[];
	content?: string;
}

export const CouponsGallery = ({ sectionProps, coupons, title, content }: CouponsGalleryProps) => {
	return (
		<Section {...sectionProps}>
			<div className="mx-auto w-full max-w-[1222px] px-5 xl:px-0">
				{title ? (
					<h2 className="text-neutral-0 border-neutral-4 mb-8 border-b pt-8 pb-4 text-center text-[32px] font-extrabold lg:text-start">
						{title}
					</h2>
				) : null}

				<div className="flex max-w-[1222px] flex-col items-center gap-x-[7px] gap-y-[7px] self-center sm:flex-row sm:flex-wrap sm:justify-center lg:gap-y-[22px] xl:justify-around">
					{coupons?.map((coupon, index) => (
						<CouponCard key={`${coupon.coupon}-${index}`} {...coupon} />
					))}
				</div>
				{content ? (
					<div className="font-lato text-neutral-1 my-14 text-sm">
						<RichText content={content} />
					</div>
				) : null}
			</div>
		</Section>
	);
};

export const CouponsGallerySchema: SchemaObject<CouponsGalleryProps> = {
	type: 'object',
	title: 'Coupons Gallery - Lojas Torra',
	default: COUPONS_GALLERY_MOCK,
	properties: {
		sectionProps: SectionSchema,
		title: {
			type: 'string',
			title: 'Título',
		},
		coupons: {
			type: 'array',
			title: 'Lista de cupons',
			items: CouponCardSchema,
		},
		content: {
			type: 'string',
			title: 'Informações adicionais',
			widget: { 'ui:widget': 'draftjs-rich-text' },
		},
	},
	required: ['coupons'],
};
