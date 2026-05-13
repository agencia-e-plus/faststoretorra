import { type Matchable, MatcherConfigSchema } from '../../../../sdk/matcher';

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

export const ProductCardSealSchema: SchemaObject<ProductCardSeal> = {
	type: 'object',
	title: 'Selo',
	properties: {
		label: { type: 'string', title: 'Texto do selo' },
		image: {
			type: 'string',
			title: 'Imagem (URL)',
			widget: { 'ui:widget': 'media-gallery' },
		},
		size: { type: 'string', title: 'Tamanho (ex.: 32x32)' },
		bgColor: { type: 'string', title: 'Cor de fundo' },
		bgTransparent: { type: 'boolean', title: 'Fundo transparente' },
		color: { type: 'string', title: 'Cor do texto' },
		position: {
			type: 'string',
			title: 'Posição',
			enum: ['top-left', 'bottom-left', 'bottom-right'],
			enumNames: ['Superior esquerdo', 'Inferior esquerdo', 'Inferior direito'],
		},
		showInShelf: { type: 'boolean', title: 'Mostrar na prateleira' },
		showInPDP: { type: 'boolean', title: 'Mostrar na PDP' },
		matcherConfig: MatcherConfigSchema,
	},
};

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
