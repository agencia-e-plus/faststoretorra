export interface BannerSliderDotsProps {
	length: number;
}

export const BannerSliderDots = ({ length }: BannerSliderDotsProps) => (
	<ul className="carousel absolute bottom-2 left-1/2 flex -translate-x-1/2 justify-center">
		{Array.from({ length }).map((_, index) => (
			<li key={index} className="carousel-item p-1">
				<button
					type="button"
					data-dot={index}
					aria-label={`Ir para o slide ${index + 1}`}
					className="focus:outline-none data-active:[&>div]:w-12"
				>
					<div className="h-[4.87px] w-4 rounded bg-white transition-colors duration-400 ease-in-out" />
				</button>
			</li>
		))}
	</ul>
);
