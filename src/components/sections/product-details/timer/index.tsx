import { useGlobalConfig } from '../../../../hooks/useGlobalConfig';
import { useMatching } from '../../../../hooks/useMatching';
import { useTimer } from '../../../../hooks/useTimer';
import { Icon } from '../../../ui/Icon';
import { usePDPContext } from '../../../../hooks/usePDPContext';

function PDPTimer() {
	const { product } = usePDPContext();
	const { timers = [] } = useGlobalConfig();
	const filteredTimers = useMatching(timers, product).filter((timer) => timer.showInPDP);
	const [timer] = filteredTimers;

	if (!timer) return null;

	return <PDPTimerCountdown key={`${timer.start}-${timer.end}`} timer={timer} />;
}

function PDPTimerCountdown({ timer }: { timer: TimerItem }) {
	const { start, end, layout } = timer;

	const startDate = (start ? new Date(start) : new Date()).getTime();
	const endDate = new Date(end).getTime();

	const timeLeft = useTimer({ startDate, endDate });

	if (timeLeft.status !== 'in-progress') return null;

	const hours = timeLeft.hours.toString().padStart(2, '0');
	const minutes = timeLeft.minutes.toString().padStart(2, '0');
	const seconds = timeLeft.seconds.toString().padStart(2, '0');

	return (
		<div
			className="bg-primary mb-2 flex h-[53px] max-w-[455px] items-center justify-center gap-1 leading-none text-white md:rounded-md"
			style={{ backgroundColor: layout?.bgColor, color: layout?.textColor }}
		>
			<span className="text-sm leading-none font-bold uppercase">Termina em:</span>{' '}
			<Icon id="Timer" width={24} height={23} className="text-white" />{' '}
			<span className="min-w-[70px] text-[17px] leading-none font-bold">
				{hours}:{minutes}:{seconds}
			</span>
		</div>
	);
}

type TimerItem = NonNullable<ReturnType<typeof useGlobalConfig>['timers']>[number];

export default PDPTimer;
