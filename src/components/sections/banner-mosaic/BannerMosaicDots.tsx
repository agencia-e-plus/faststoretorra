import { Dot } from '../../ui/slider';

export interface BannerMosaicDotsControl {
	type?: 'v1' | 'v2';
	hideControls?: {
		mobile?: boolean;
		desktop?: boolean;
	};
}

export const BannerMosaicDotsControlSchema: SchemaObject<BannerMosaicDotsControl> = {
	type: 'object',
	title: 'Indicadores (dots)',
	properties: {
		type: {
			type: 'string',
			title: 'Estilo',
			enum: ['v1', 'v2'],
		},
		hideControls: {
			type: 'object',
			title: 'Esconder dots',
			properties: {
				mobile: { type: 'boolean', title: 'Mobile' },
				desktop: { type: 'boolean', title: 'Desktop' },
			},
		},
	},
};

export interface BannerMosaicDotsProps {
	mosaicId: string;
	pageCount: number;
	dotsControl?: BannerMosaicDotsControl;
}

const V1Dots = ({ mosaicId, pageCount }: Pick<BannerMosaicDotsProps, 'mosaicId' | 'pageCount'>) => (
	<div className="absolute bottom-0 grid w-full place-items-center">
		<ul className="carousel z-10 flex flex-wrap justify-center gap-2">
			{Array.from({ length: pageCount }).map((_, i) => (
				<li key={`${mosaicId}-dot-${i}`} className="carousel-item">
					<Dot index={i} className="group cursor-pointer rounded focus:outline-none">
						<div
							id={`${mosaicId}--${i}`}
							className="bg-neutral-3 group-data-active:bg-primary-700 h-[4.87px] w-4 rounded duration-300 group-data-active:w-12"
						/>
					</Dot>
				</li>
			))}
		</ul>
	</div>
);

const V2Dots = ({ mosaicId, pageCount }: Pick<BannerMosaicDotsProps, 'mosaicId' | 'pageCount'>) => (
	<div className="absolute bottom-0 grid w-full place-items-center">
		<ul className="carousel z-10 flex flex-wrap justify-center gap-2">
			{Array.from({ length: pageCount }).map((_, i) => (
				<li key={`${mosaicId}-dot-${i}`} className="carousel-item">
					<Dot index={i} className="group cursor-pointer rounded focus:outline-none">
						<div
							id={`${mosaicId}--${i}`}
							className="bg-neutral-3 h-[4.87px] w-4 rounded duration-300 group-data-active:w-12"
						/>
					</Dot>
				</li>
			))}
		</ul>
	</div>
);

export const BannerMosaicDots = ({ mosaicId, pageCount, dotsControl }: BannerMosaicDotsProps) => {
	if (dotsControl?.hideControls?.mobile || dotsControl?.hideControls?.desktop) return null;
	if (pageCount < 2) return null;
	if (dotsControl?.type === 'v1') return <V1Dots mosaicId={mosaicId} pageCount={pageCount} />;
	if (dotsControl?.type === 'v2') return <V2Dots mosaicId={mosaicId} pageCount={pageCount} />;
	return null;
};
