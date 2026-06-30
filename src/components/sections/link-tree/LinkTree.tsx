import { Section, SectionProps, SectionSchema } from '../../ui/Section';
import { LINK_TREE_MOCK } from './link-tree.mock';

const PONTOS_WHITE_SRC = 'https://decoims.com/lojastorra-2/3e866920-f9ee-43a6-abc9-0f58d5870a58/pontos.svg';
const PONTOS_ORANGE_SRC = 'https://decoims.com/lojastorra-2/afb5bc53-3527-47fb-b8c8-34d80c160000/pontos-laranja.svg';

export interface LinkTreeLink {
	label: string;
	href: string;
	newTab?: boolean;
	gaEvent?: GAEvent;
}

export interface LinkTreeSocial {
	label: string;
	href: string;
	icon: string;
	newTab?: boolean;
	gaEvent?: GAEvent;
}

export interface LinkTreeProps {
	sectionProps: SectionProps;
	title?: string;
	description?: string;
	style?: 'Dark' | 'Ligth';
	links?: LinkTreeLink[];
	bgImage?: string;
	avatar?: string;
	titleRedes?: string;
	social?: LinkTreeSocial[];
}

const LinkTreeGaSchema: SchemaObject<GAEvent> = {
	type: 'object',
	title: 'Evento Analytics (opcional)',
	properties: {
		eventType: {
			type: 'string',
			title: 'Tipo de evento',
			enum: ['click', 'view', 'both', 'none'],
		},
		promotionID: { type: 'string', title: 'promotion-id' },
		promotionName: { type: 'string', title: 'promotion-name' },
		locationID: { type: 'string', title: 'location-id' },
		creativeName: { type: 'string', title: 'creative-name' },
		creativeSlot: { type: 'string', title: 'creative-slot' },
	},
};

const LinkTreeLinkSchema: SchemaObject<LinkTreeLink> = {
	type: 'object',
	title: 'Link',
	required: ['label', 'href'],
	properties: {
		label: {
			type: 'string',
			title: 'Texto',
		},
		href: {
			type: 'string',
			title: 'URL',
		},
		newTab: {
			type: 'boolean',
			title: 'Abrir em nova aba',
		},
		gaEvent: LinkTreeGaSchema,
	},
};

const LinkTreeSocialSchema: SchemaObject<LinkTreeSocial> = {
	type: 'object',
	title: 'Rede social',
	required: ['label', 'href', 'icon'],
	properties: {
		label: {
			type: 'string',
			title: 'Nome',
		},
		href: {
			type: 'string',
			title: 'URL',
		},
		icon: {
			type: 'string',
			title: 'Ícone',
			widget: { 'ui:widget': 'media-gallery' },
		},
		newTab: {
			type: 'boolean',
			title: 'Abrir em nova aba',
		},
		gaEvent: LinkTreeGaSchema,
	},
};

function linkTreeGaAttributes(ga?: GAEvent): Record<string, string> {
	if (!ga) return {};

	const out: Record<string, string> = {};
	if (ga.eventType) out['data-ga-event-type'] = ga.eventType;
	if (ga.promotionID) out['data-ga-promotion-id'] = ga.promotionID;
	if (ga.promotionName) out['data-ga-promotion-name'] = ga.promotionName;
	if (ga.locationID) out['data-ga-location-id'] = ga.locationID;
	if (ga.creativeName) out['data-ga-creative-name'] = ga.creativeName;
	if (ga.creativeSlot) out['data-ga-creative-slot'] = ga.creativeSlot;
	return out;
}

export const LinkTree = ({
	sectionProps,
	bgImage,
	avatar,
	title = '',
	description = '',
	style,
	links,
	titleRedes = '',
	social,
}: LinkTreeProps) => {
	const isDark = style === 'Dark';

	return (
		<Section {...sectionProps}>
			<div
				className="flex flex-col items-center justify-start gap-10 overflow-y-hidden bg-white p-10"
				style={bgImage ? { background: `url(${bgImage})` } : undefined}
			>
				<header className="flex flex-col items-center justify-center gap-1">
					<div className="bg-base-100 mb-3 w-min rounded-full p-4">
						{avatar ? (
							<img src={avatar} width={150} height={150} alt="" loading="lazy" decoding="async" />
						) : null}
					</div>
					<h3 className="text-neutral-1 text-2xl leading-none font-bold lg:text-3xl">{title}</h3>
					<p className="text-neutral-1 text-1xl leading-none lg:text-2xl">
						<strong>{description}</strong>
					</p>
				</header>

				<main className="w-full max-w-[400px]">
					<ul className="flex flex-col items-center justify-center gap-4">
						{links?.map((link) => {
							const gaAttrs = linkTreeGaAttributes(link.gaEvent);

							return (
								<li key={link.href} className="links w-full">
									<a
										href={link.href}
										target={link.newTab ? '_blank' : undefined}
										rel={link.newTab ? 'noopener noreferrer' : undefined}
										aria-label={link.label}
										{...gaAttrs}
										className={
											isDark
												? 'group bt-links border-primary-700 bg-primary-700 hover:text-primary-700 relative block w-full rounded-full border p-3 text-center text-base text-white uppercase duration-300 ease-out hover:bg-white'
												: 'group bt-links text-primary-700 border-primary-700 hover:bg-primary-700 relative block w-full rounded-full border bg-white p-3 text-center text-base uppercase duration-300 ease-out hover:text-white'
										}
									>
										{link.label}
										<img
											src={isDark ? PONTOS_WHITE_SRC : PONTOS_ORANGE_SRC}
											width={33}
											height={33}
											alt=""
											className="absolute top-2 right-5 block group-hover:hidden"
											loading="lazy"
											decoding="async"
										/>
										<img
											src={isDark ? PONTOS_ORANGE_SRC : PONTOS_WHITE_SRC}
											width={33}
											height={33}
											alt=""
											className="absolute top-2 right-5 hidden group-hover:block"
											loading="lazy"
											decoding="async"
										/>
									</a>
								</li>
							);
						})}
					</ul>
				</main>

				<footer className="mt-5">
					<h3 className="text-neutral-1 text-1xl text-center leading-none lg:text-2xl">{titleRedes}</h3>
					<ul className="bottom-[49px] flex w-full max-w-[680px] flex-row justify-center rounded-[12px] bg-white/90 px-0 py-0 lg:px-6 lg:py-4">
						{social?.map((item) => {
							const gaAttrs = linkTreeGaAttributes(item.gaEvent);

							return (
								<li key={item.href} className="mb-6 p-3 ease-out">
									<a
										href={item.href}
										target={item.newTab ? '_blank' : undefined}
										rel={item.newTab ? 'noopener noreferrer' : undefined}
										aria-label={item.label}
										{...gaAttrs}
										className="group inline-block"
									>
										<img
											src={item.icon}
											width={33}
											height={33}
											alt=""
											className="transition-all duration-300 ease-out group-hover:scale-110 group-hover:brightness-110"
											loading="lazy"
											decoding="async"
										/>
									</a>
								</li>
							);
						})}
					</ul>
				</footer>
			</div>
		</Section>
	);
};

export const LinkTreeSchema: SchemaObject<LinkTreeProps> = {
	type: 'object',
	title: 'Link Tree - Lojas Torra',
	default: LINK_TREE_MOCK,
	properties: {
		sectionProps: SectionSchema,
		title: {
			type: 'string',
			title: 'Título',
		},
		description: {
			type: 'string',
			title: 'Descrição',
		},
		style: {
			type: 'string',
			title: 'Estilo dos botões',
			enum: ['Dark', 'Ligth'],
			default: 'Dark',
		},
		links: {
			type: 'array',
			title: 'Links',
			items: LinkTreeLinkSchema,
		},
		bgImage: {
			type: 'string',
			title: 'Imagem de fundo',
			widget: { 'ui:widget': 'media-gallery' },
		},
		avatar: {
			type: 'string',
			title: 'Avatar',
			widget: { 'ui:widget': 'media-gallery' },
		},
		titleRedes: {
			type: 'string',
			title: 'Título das redes sociais',
		},
		social: {
			type: 'array',
			title: 'Redes sociais',
			items: LinkTreeSocialSchema,
		},
	},
};
