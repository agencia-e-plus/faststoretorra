import { useEffect, useRef, useState } from 'react';
import { Icon } from '../../../ui/Icon';
import { RichText } from '../../../ui/RichText';
import { Button } from '../../../ui/Button';
import { twMerge } from 'tailwind-merge';

export const Description = ({ text }: { text: string }) => {
	const [isExpanded, setIsExpanded] = useState(false);
	const descriptionRef = useRef<HTMLDivElement>(null);
	const wasExpandedRef = useRef(false);

	useEffect(() => {
		if (wasExpandedRef.current && !isExpanded) {
			descriptionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
		}
		wasExpandedRef.current = isExpanded;
	}, [isExpanded]);

	return (
		<div className="mt-5 flex flex-col gap-2" ref={descriptionRef}>
			<div className="flex items-center justify-between">
				<h2>
					<strong className="text-neutral-1 text-sm font-semibold">Descrição do Produto</strong>
				</h2>
			</div>
			<div
				data-expanded={isExpanded ? '' : undefined}
				className="relative max-h-28 overflow-hidden transition-all duration-300 data-expanded:max-h-fit"
			>
				<RichText
					content={text}
					className="prose font-tt-norms text-neutral-1 text-sm leading-tight [&_p:empty]:h-[1lh]"
				/>
				{!isExpanded && (
					<div className="pointer-events-none absolute bottom-0 left-0 h-12 w-full bg-linear-to-t from-white via-white/60 to-transparent" />
				)}
			</div>
			<Button
				onClick={() => {
					setIsExpanded(!isExpanded);
				}}
				aria-expanded={isExpanded}
				className="font-lato text-primary inline-flex items-center gap-1 self-start text-sm leading-4 font-semibold"
			>
				<span className="underline">{isExpanded ? 'Ver menos' : 'Ver mais'}</span>
				<Icon
					id={isExpanded ? 'DescChevronUp' : 'DescChevronDown'}
					width={13}
					height={7}
					className="text-primary relative top-px"
				/>
			</Button>
		</div>
	);
};
