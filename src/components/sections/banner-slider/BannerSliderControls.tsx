import { Icon } from '../../ui/Icon';
import { NextButton, PrevButton } from '../../ui/slider';

export const BannerSliderControls = () => (
	<div className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2">
		<div className="mx-auto flex w-full max-w-7xl items-center justify-between px-5">
			<PrevButton className="group pointer-events-auto cursor-pointer rounded-full bg-black/50 p-1">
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
			<NextButton className="group pointer-events-auto cursor-pointer rounded-full bg-black/50 p-1">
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
	</div>
);
