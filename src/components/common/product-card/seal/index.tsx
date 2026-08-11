import { type Matchable } from '../../../../sdk/matcher';

export interface ProductCardSeal extends Matchable {
	label?: string;
	image?: string;
	size?: string;
	bgColor?: string;
	bgTransparent?: boolean;
	color?: string;
	position?: 'top-left' | 'bottom-left' | 'bottom-right';
	showInShelf?: boolean;
	showInPDP?: boolean;
}

export interface SealBadgeProps {
	seal: ProductCardSeal;
}

export const SealBadge = (props: SealBadgeProps) => {
	const { seal } = props;
	const sizeParts = seal.size?.split('x');
	const w = sizeParts?.[0];
	const h = sizeParts?.[1];

	return (
		<div
			className={`flex items-center text-xs leading-none font-bold ${!seal.image ? 'max-w-fit px-2.5 py-1.5' : ''}`}
			style={{
				backgroundColor: seal.bgColor ?? (seal.position === 'top-left' ? 'transparent' : '#ffffff'),
				color: seal.color ?? '#171843',
				backgroundRepeat: 'no-repeat',
				backgroundSize: 'contain',
				width: seal.image && w ? `${w}px` : undefined,
				height: seal.image && h ? `${h}px` : undefined,
			}}
		>
			{seal.image ? <img src={seal.image} alt="" /> : seal.label}
		</div>
	);
};
