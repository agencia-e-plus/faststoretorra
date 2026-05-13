import { useEffect, useState } from 'react';

import { type Matchable, MatcherConfigSchema } from '../../../../sdk/matcher';
import { Icon } from '../../../ui/Icon';

export interface ProductCardTimer extends Matchable {
	start?: string;
	end: string;
	layout?: {
		bgColor?: string;
		textColor?: string;
	};
	showInShelf?: boolean;
	showInPDP?: boolean;
}

const ProductCardTimerLayoutSchema: SchemaObject<NonNullable<ProductCardTimer['layout']>> = {
	type: 'object',
	title: 'Layout do cronômetro',
	properties: {
		bgColor: { type: 'string', title: 'Cor de fundo' },
		textColor: { type: 'string', title: 'Cor do texto' },
	},
};

export const ProductCardTimerSchema: SchemaObject<ProductCardTimer> = {
	type: 'object',
	title: 'Cronômetro',
	required: ['end'],
	properties: {
		start: {
			type: 'string',
			title: 'Data inicial',
			widget: { 'ui:widget': 'date-time' },
		},
		end: {
			type: 'string',
			title: 'Data final',
			widget: { 'ui:widget': 'date-time' },
		},
		layout: ProductCardTimerLayoutSchema,
		showInShelf: { type: 'boolean', title: 'Mostrar na prateleira' },
		showInPDP: { type: 'boolean', title: 'Mostrar na PDP' },
		matcherConfig: MatcherConfigSchema,
	},
};

export interface ProductCardTimerBarProps {
	timer: ProductCardTimer;
}

const pad = (n: number) => n.toString().padStart(2, '0');

export const ProductCardTimerBar = (props: ProductCardTimerBarProps) => {
	const { timer } = props;
	const startMs = timer.start ? new Date(timer.start).getTime() : Date.now();
	const endMs = new Date(timer.end).getTime();
	const { layout } = timer;

	const [now, setNow] = useState<number | null>(null);

	useEffect(() => {
		setNow(Date.now());
		const id = window.setInterval(() => setNow(Date.now()), 1000);
		return () => window.clearInterval(id);
	}, []);

	if (now === null || now < startMs || now > endMs) return null;

	const left = endMs - now;
	const hours = Math.floor(left / 3600000);
	const minutes = Math.floor((left % 3600000) / 60000);
	const seconds = Math.floor((left % 60000) / 1000);

	return (
		<div className="mt-2 flex h-[45px] w-full bg-white px-3 duration-500 md:px-0">
			<span
				className="bg-primary flex h-[45px] w-[45px] items-center justify-center rounded-s-md"
				style={{ backgroundColor: layout?.bgColor }}
			>
				<Icon id="Timer" width={24} height={23} className="text-white" />
			</span>
			<div
				className="border-primary flex grow flex-wrap items-center justify-center gap-x-1 border py-1 text-center leading-none"
				style={{
					border: layout?.bgColor ? `1px solid ${layout.bgColor}` : undefined,
				}}
			>
				<span
					className="text-primary text-sm leading-none font-semibold whitespace-nowrap uppercase"
					style={{ color: layout?.bgColor }}
				>
					Termina em:
				</span>{' '}
				<span
					className="w-[58px] text-sm leading-none font-semibold text-[#191A45]"
					style={{ color: layout?.textColor }}
				>
					{pad(hours)}:{pad(minutes)}:{pad(seconds)}
				</span>
			</div>
		</div>
	);
};
