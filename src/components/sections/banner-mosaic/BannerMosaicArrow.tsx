import { Icon } from '../../ui/Icon';
import { NextButton, PrevButton } from '../../ui/slider';

export interface BannerMosaicArrowControl {
	type?: 'v1' | 'v2' | 'v3' | 'v4';
	hideControls?: {
		mobile?: boolean;
		desktop?: boolean;
	};
}

export const BannerMosaicArrowControlSchema: SchemaObject<BannerMosaicArrowControl> = {
	type: 'object',
	title: 'Setas',
	properties: {
		type: {
			type: 'string',
			title: 'Estilo',
			enum: ['v1', 'v2', 'v3', 'v4'],
		},
		hideControls: {
			type: 'object',
			title: 'Esconder setas',
			properties: {
				mobile: { type: 'boolean', title: 'Mobile' },
				desktop: { type: 'boolean', title: 'Desktop' },
			},
		},
	},
};

export interface BannerMosaicArrowProps {
	arrowControl?: BannerMosaicArrowControl;
	imageHeight?: number | string;
}

const topFromImageHeight = (imageHeight?: number | string) => {
	if (!imageHeight) return '50%';
	if (typeof imageHeight === 'number') return `${imageHeight / 2}px`;
	return `calc(${imageHeight} / 2)`;
};

const V4ArrowControls = ({ imageHeight }: { imageHeight?: number | string }) => (
	<>
		<div
			className="absolute left-1 hidden translate-y-[-50%] group-data-[has-invisible=true]/mosaic:block"
			style={{ top: topFromImageHeight(imageHeight) }}
		>
			<PrevButton>
				<Icon
					className="text-neutral-1 cursor-pointer"
					width={34}
					height={34}
					id="ArrowLeftCircleBg"
					strokeWidth={3}
				/>
			</PrevButton>
		</div>
		<div
			className="absolute right-1 hidden translate-y-[-50%] group-data-[has-invisible=true]/mosaic:block"
			style={{ top: topFromImageHeight(imageHeight) }}
		>
			<NextButton>
				<Icon
					className="text-neutral-1 cursor-pointer"
					width={34}
					height={34}
					id="ArrowRightCircleBg"
					strokeWidth={3}
				/>
			</NextButton>
		</div>
	</>
);

const V3ArrowControls = ({ imageHeight }: { imageHeight?: number | string }) => (
	<>
		<div
			className="absolute left-0 hidden translate-y-[-50%] group-data-[has-invisible=true]/mosaic:block sm:left-[-45px]"
			style={{ top: topFromImageHeight(imageHeight) }}
		>
			<PrevButton>
				<Icon
					className="text-neutral-1 cursor-pointer"
					width={34}
					height={34}
					id="ArrowLeftCircleBg"
					strokeWidth={3}
				/>
			</PrevButton>
		</div>
		<div
			className="absolute right-0 hidden translate-y-[-50%] group-data-[has-invisible=true]/mosaic:block sm:right-[-45px]"
			style={{ top: topFromImageHeight(imageHeight) }}
		>
			<NextButton>
				<Icon
					className="text-neutral-1 cursor-pointer"
					width={34}
					height={34}
					id="ArrowRightCircleBg"
					strokeWidth={3}
				/>
			</NextButton>
		</div>
	</>
);

const V2ArrowControls = ({ imageHeight }: { imageHeight?: number | string }) => (
	<>
		<div
			className="absolute left-1 hidden -translate-y-1/2 group-data-[has-invisible=true]/mosaic:block"
			style={{ top: topFromImageHeight(imageHeight) }}
		>
			<PrevButton className="group cursor-pointer rounded-full bg-black/50 p-1">
				<Icon
					className="text-white transition-all duration-300 group-hover:hidden"
					width={34}
					height={34}
					id="ArrowLeftCircle"
					strokeWidth={3}
				/>
				<Icon
					className="hidden text-white transition-all duration-300 group-hover:block"
					width={34}
					height={34}
					id="ArrowLeftCircleBg"
					strokeWidth={3}
				/>
			</PrevButton>
		</div>
		<div
			className="absolute right-1 hidden -translate-y-1/2 group-data-[has-invisible=true]/mosaic:block"
			style={{ top: topFromImageHeight(imageHeight) }}
		>
			<NextButton className="group cursor-pointer rounded-full bg-black/50 p-1">
				<Icon
					className="text-white transition-all duration-300 group-hover:hidden"
					width={34}
					height={34}
					id="ArrowRightCircle"
					strokeWidth={3}
				/>
				<Icon
					className="hidden text-white transition-all duration-300 group-hover:block"
					width={34}
					height={34}
					id="ArrowRightCircleBg"
					strokeWidth={3}
				/>
			</NextButton>
		</div>
	</>
);

const V1ArrowControls = ({ imageHeight }: { imageHeight?: number | string }) => (
	<>
		<div
			className="absolute left-1 hidden -translate-y-1/2 group-data-[has-invisible=true]/mosaic:block"
			style={{ top: topFromImageHeight(imageHeight) }}
		>
			<PrevButton className="px-3 disabled:hidden">
				<Icon width={12} height={20} id="ChevronLeft" strokeWidth={3} className="text-success-light" />
			</PrevButton>
		</div>
		<div
			className="absolute right-1 hidden -translate-y-1/2 group-data-[has-invisible=true]/mosaic:block"
			style={{ top: topFromImageHeight(imageHeight) }}
		>
			<NextButton className="px-3 disabled:hidden">
				<Icon width={12} height={20} id="ChevronRight" strokeWidth={3} className="text-success-light" />
			</NextButton>
		</div>
	</>
);

export const BannerMosaicArrow = ({ arrowControl, imageHeight }: BannerMosaicArrowProps) => {
	if (!arrowControl || arrowControl.hideControls?.mobile || arrowControl.hideControls?.desktop) {
		return null;
	}
	if (arrowControl.type === 'v1') return <V1ArrowControls imageHeight={imageHeight} />;
	if (arrowControl.type === 'v2') return <V2ArrowControls imageHeight={imageHeight} />;
	if (arrowControl.type === 'v3') return <V3ArrowControls imageHeight={imageHeight} />;
	if (arrowControl.type === 'v4') return <V4ArrowControls imageHeight={imageHeight} />;
	return null;
};
