import { Icon } from '../../ui/Icon';
import { NextButton, PrevButton } from '../../ui/slider';

export const BannerSliderControls = () => (
	<>
		<div className="absolute top-[calc(50%-16px)] left-5 xl:left-[calc(50%-610px)]">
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
		<div className="absolute top-[calc(50%-16px)] right-5 xl:right-[calc(50%-610px)]">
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
